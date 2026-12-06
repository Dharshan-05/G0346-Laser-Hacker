export function createAudioEngine(initialSettings) {
  let ctx = null;
  let ambienceNodes = null;
  let settings = { ...initialSettings };

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', gain = 0.2 }) {
    if (settings.muted || settings.sfxVolume <= 0) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const vol = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    const peak = Math.max(0.001, gain * settings.sfxVolume);
    vol.gain.setValueAtTime(peak, now);
    vol.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(vol);
    vol.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function startAmbience() {
    if (settings.muted || settings.ambienceVolume <= 0 || ambienceNodes) return;
    const audio = ensureContext();
    if (!audio) return;

    const osc = audio.createOscillator();
    const lfo = audio.createOscillator();
    const lfoGain = audio.createGain();
    const master = audio.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 55;

    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;

    lfo.frequency.value = 0.25;
    lfoGain.gain.value = 60;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    master.gain.value = 0.05 * settings.ambienceVolume;

    osc.connect(filter);
    filter.connect(master);
    master.connect(audio.destination);

    osc.start();
    lfo.start();
    ambienceNodes = { osc, lfo, master };
  }

  function stopAmbience() {
    if (!ambienceNodes) return;
    try {
      ambienceNodes.osc.stop();
      ambienceNodes.lfo.stop();
      ambienceNodes.master.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
    ambienceNodes = null;
  }

  function updateSettings(newSettings) {
    settings = { ...newSettings };
    if (settings.muted || settings.ambienceVolume <= 0) {
      stopAmbience();
    } else if (ambienceNodes) {
      ambienceNodes.master.gain.value = 0.05 * settings.ambienceVolume;
    }
  }

  return {
    unlock: ensureContext,
    updateSettings,
    startAmbience,
    stopAmbience,
    playClick: () => playTone({ freq: 620, endFreq: 420, duration: 0.06, type: 'triangle', gain: 0.14 }),
    playSelect: () => playTone({ freq: 520, endFreq: 780, duration: 0.08, type: 'sine', gain: 0.16 }),
    playRotate: () => playTone({ freq: 340, endFreq: 490, duration: 0.09, type: 'triangle', gain: 0.18 }),
    playVictory: () => {
      playTone({ freq: 523.25, duration: 0.14, type: 'triangle', gain: 0.22 });
      setTimeout(() => playTone({ freq: 659.25, duration: 0.14, type: 'triangle', gain: 0.22 }), 110);
      setTimeout(() => playTone({ freq: 783.99, endFreq: 1046.5, duration: 0.28, type: 'sine', gain: 0.25 }), 220);
    },
    playAlarm: () => {
      playTone({ freq: 420, endFreq: 210, duration: 0.22, type: 'sawtooth', gain: 0.24 });
      setTimeout(() => playTone({ freq: 390, endFreq: 180, duration: 0.26, type: 'sawtooth', gain: 0.24 }), 210);
    }
  };
}
