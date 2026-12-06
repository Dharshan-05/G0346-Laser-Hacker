import { LEVEL_DEFINITIONS } from '../levels.js';

export function createMenuUI({ progress, onPlay, onSelectLevel, onSettingsChanged, onResetProgress, audio }) {
  const screens = {
    menu: document.getElementById('screen-menu'),
    levels: document.getElementById('screen-levels'),
    instructions: document.getElementById('screen-instructions'),
    settings: document.getElementById('screen-settings'),
    game: document.getElementById('screen-game')
  };

  let settingsReturnTarget = 'menu';

  function showScreen(name) {
    for (const [key, el] of Object.entries(screens)) {
      if (el) el.classList.toggle('active', key === name);
    }
    if (name === 'levels') {
      renderLevelCards();
    }
  }

  function renderLevelCards() {
    const grid = document.getElementById('level-cards-grid');
    if (!grid) return;
    grid.innerHTML = '';

    for (const lvl of LEVEL_DEFINITIONS) {
      const unlocked = progress.unlockedLevels.includes(lvl.id);
      const completed = progress.completedLevels.includes(lvl.id);
      const bestScore = progress.bestScores[lvl.id] ?? 0;
      const bestTime = progress.bestTimes[lvl.id];
      const bestStars = progress.bestStars[lvl.id] ?? 0;

      const card = document.createElement('article');
      card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;

      const statusText = completed ? 'COMPLETED' : unlocked ? 'UNLOCKED' : 'LOCKED';
      const statusClass = completed ? 'completed' : unlocked ? '' : 'locked';
      const starsStr = '★'.repeat(bestStars) + '☆'.repeat(3 - bestStars);
      const timeStr = bestTime !== undefined ? `${bestTime}s` : '--';

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-num">LEVEL ${lvl.code}</span>
          <span class="level-status-pill ${statusClass}">${statusText}</span>
        </div>
        <h3 class="level-card-title">${lvl.title}</h3>
        <p class="level-card-desc">${lvl.description}</p>
        <div class="level-card-meta">
          <span>${lvl.difficulty.toUpperCase()}</span>
          <span>BEST: ${bestScore} (${timeStr}) ${starsStr}</span>
        </div>
        <button class="cyber-btn ${unlocked ? 'cyber-btn-primary' : ''}" ${unlocked ? '' : 'disabled'}>
          <span class="btn-icon">${unlocked ? '▶' : '🔒'}</span>
          <span class="btn-label">${unlocked ? 'DEPLOY' : 'LOCKED'}</span>
        </button>
      `;

      const btn = card.querySelector('button');
      if (unlocked && btn) {
        btn.addEventListener('click', () => {
          audio.unlock();
          audio.playClick();
          onSelectLevel(lvl.id);
        });
      }
      grid.appendChild(card);
    }
  }

  document.getElementById('btn-menu-play')?.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    onPlay();
  });
  document.getElementById('btn-menu-levels')?.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    showScreen('levels');
  });
  document.getElementById('btn-menu-instructions')?.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    showScreen('instructions');
  });
  document.getElementById('btn-menu-settings')?.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    settingsReturnTarget = 'menu';
    showScreen('settings');
  });
  document.getElementById('btn-menu-quit')?.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    document.getElementById('overlay-quit')?.classList.remove('hidden');
  });
  document.getElementById('btn-quit-return')?.addEventListener('click', () => {
    audio.playClick();
    document.getElementById('overlay-quit')?.classList.add('hidden');
  });

  document.getElementById('btn-levels-back')?.addEventListener('click', () => {
    audio.playClick();
    showScreen('menu');
  });
  document.getElementById('btn-instructions-back')?.addEventListener('click', () => {
    audio.playClick();
    showScreen('menu');
  });
  document.getElementById('btn-settings-back')?.addEventListener('click', () => {
    audio.playClick();
    showScreen(settingsReturnTarget);
  });

  const muteBtn = document.getElementById('setting-mute');
  const sfxSlider = document.getElementById('setting-sfx-volume');
  const sfxVal = document.getElementById('sfx-volume-val');
  const ambSlider = document.getElementById('setting-ambience-volume');
  const ambVal = document.getElementById('ambience-volume-val');
  const hintsBtn = document.getElementById('setting-hints');
  const fullscreenBtn = document.getElementById('setting-fullscreen');
  const resetBtn = document.getElementById('btn-reset-progress');

  function syncSettingsUI() {
    const s = progress.settings;
    if (muteBtn) {
      muteBtn.textContent = s.muted ? 'MUTED' : 'UNMUTED';
      muteBtn.classList.toggle('active', !s.muted);
      muteBtn.setAttribute('aria-pressed', String(s.muted));
    }
    if (sfxSlider && sfxVal) {
      const pct = Math.round(s.sfxVolume * 100);
      sfxSlider.value = String(pct);
      sfxVal.textContent = `${pct}%`;
    }
    if (ambSlider && ambVal) {
      const pct = Math.round(s.ambienceVolume * 100);
      ambSlider.value = String(pct);
      ambVal.textContent = `${pct}%`;
    }
    if (hintsBtn) {
      hintsBtn.textContent = s.showHints ? 'ON' : 'OFF';
      hintsBtn.classList.toggle('active', s.showHints);
      hintsBtn.setAttribute('aria-pressed', String(s.showHints));
    }
  }

  muteBtn?.addEventListener('click', () => {
    progress.settings.muted = !progress.settings.muted;
    syncSettingsUI();
    onSettingsChanged();
    audio.playClick();
  });

  sfxSlider?.addEventListener('input', () => {
    progress.settings.sfxVolume = Number(sfxSlider.value) / 100;
    syncSettingsUI();
    onSettingsChanged();
  });

  ambSlider?.addEventListener('input', () => {
    progress.settings.ambienceVolume = Number(ambSlider.value) / 100;
    syncSettingsUI();
    onSettingsChanged();
  });

  hintsBtn?.addEventListener('click', () => {
    progress.settings.showHints = !progress.settings.showHints;
    syncSettingsUI();
    onSettingsChanged();
    audio.playClick();
  });

  fullscreenBtn?.addEventListener('click', () => {
    audio.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  resetBtn?.addEventListener('click', () => {
    const confirmed = typeof window.confirm === 'function'
      ? window.confirm('Reset all 20 levels, best scores, and stars?')
      : true;
    if (!confirmed) return;
    onResetProgress();
    syncSettingsUI();
    renderLevelCards();
    audio.playClick();
  });

  syncSettingsUI();

  return {
    showScreen,
    renderLevelCards,
    syncSettingsUI,
    openSettingsFromGame: () => {
      settingsReturnTarget = 'game';
      showScreen('settings');
    }
  };
}
