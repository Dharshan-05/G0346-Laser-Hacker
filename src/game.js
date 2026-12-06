import { LEVEL_DEFINITIONS, loadLevelInstance } from './levels.js';
import { updateBlockers } from './blocker.js';
import { traceLaserPath } from './laser.js';
import { moveMirror, rotateMirror } from './mirror.js';
import { evaluateAlarmState } from './alarm.js';
import { calculateScore, recordLevelCompletion, saveProgress } from './state.js';
import { renderScene } from './renderer.js';
import { createParticleSystem } from './particles.js';

export function createGameController({ canvas, progress, audio, hud, overlays, onExitToMenu }) {
  const ctx = canvas.getContext('2d');
  const particles = createParticleSystem();

  let currentLevel = null;
  let laserResult = null;
  let selectedMirrorId = null;
  let status = 'idle'; // 'idle' | 'playing' | 'paused' | 'victory_pending' | 'victory' | 'gameover'
  let elapsedSec = 0;
  let timeRemaining = 0;
  let moves = 0;
  let victoryDelay = 0;
  let animTime = 0;
  let rafId = null;
  let lastFrameTs = 0;

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function startLoop() {
    stopLoop();
    lastFrameTs = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameTs) / 1000));
      lastFrameTs = now;
      update(dt);
      render();
      if (status === 'playing' || status === 'victory_pending') {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  function startLevel(levelId) {
    stopLoop();
    currentLevel = loadLevelInstance(levelId);
    selectedMirrorId = currentLevel.mirrors[0]?.id ?? null;
    elapsedSec = 0;
    timeRemaining = currentLevel.timeLimit ?? 0;
    moves = 0;
    victoryDelay = 0;
    status = 'playing';
    particles.clear();

    overlays.hideAll();
    hud.setLevelMeta(currentLevel, progress.settings.showHints);

    laserResult = traceLaserPath(currentLevel);
    syncHud();
    render();
    audio.startAmbience();
    startLoop();
  }

  function pauseGame() {
    if (status !== 'playing') return;
    status = 'paused';
    stopLoop();
    audio.stopAmbience();
    overlays.showPause();
  }

  function resumeGame() {
    if (status !== 'paused') return;
    status = 'playing';
    overlays.hideAll();
    audio.startAmbience();
    startLoop();
  }

  function restartLevel() {
    if (!currentLevel) return;
    startLevel(currentLevel.id);
  }

  function exitToMenu() {
    status = 'idle';
    stopLoop();
    audio.stopAmbience();
    overlays.hideAll();
    onExitToMenu();
  }

  function selectMirror(mirrorId) {
    if (status !== 'playing' || !currentLevel) return;
    if (mirrorId && currentLevel.mirrors.some((m) => m.id === mirrorId)) {
      if (selectedMirrorId !== mirrorId) {
        selectedMirrorId = mirrorId;
        audio.playSelect();
      }
    } else {
      selectedMirrorId = null;
    }
    syncHud();
  }

  function rotateSelectedOrTarget(mirrorId, deltaDeg) {
    if (status !== 'playing' || !currentLevel) return;
    const targetId = mirrorId || selectedMirrorId || currentLevel.mirrors[0]?.id;
    const mirror = currentLevel.mirrors.find((m) => m.id === targetId);
    if (!mirror) return;

    selectedMirrorId = mirror.id;
    if (rotateMirror(mirror, deltaDeg)) {
      moves++;
      audio.playRotate();
      laserResult = traceLaserPath(currentLevel);
      particles.spawn(mirror.x, mirror.y, { count: 5, color: '#9be8ff', speedMax: 70, life: 0.3 });
      syncHud();
    }
  }

  function moveTargetMirror(mirrorId, x, y) {
    if (status !== 'playing' || !currentLevel) return;
    const mirror = currentLevel.mirrors.find((m) => m.id === mirrorId);
    if (!mirror) return;
    if (moveMirror(mirror, x, y)) {
      laserResult = traceLaserPath(currentLevel);
      syncHud();
    }
  }

  function toggleHint() {
    progress.settings.showHints = !progress.settings.showHints;
    saveProgress(progress);
    syncHud();
  }

  function update(dt) {
    if (!currentLevel) return;
    animTime += dt;

    if (status === 'playing') {
      elapsedSec += dt;
      if (currentLevel.timeLimit !== null) {
        timeRemaining = Math.max(0, timeRemaining - dt);
      }

      updateBlockers(currentLevel.blockers, dt);
      laserResult = traceLaserPath(currentLevel);

      // Subtle laser impact sparks
      if (Math.random() < 0.35 && laserResult.impactPoints.length > 0) {
        const pt = laserResult.impactPoints[laserResult.impactPoints.length - 1];
        particles.spawn(pt.x, pt.y, {
          count: 1,
          color: pt.type === 'receiver' ? '#18e66d' : '#ff3b4a',
          speedMax: 55,
          life: 0.25
        });
      }

      const alarmState = evaluateAlarmState({
        laserResult,
        receiver: currentLevel.receiver,
        timeRemaining,
        timeLimit: currentLevel.timeLimit
      });

      if (alarmState.alarmTriggered) {
        status = 'gameover';
        stopLoop();
        audio.stopAmbience();
        audio.playAlarm();
        overlays.showGameOver(alarmState.failureReason);
        syncHud();
        return;
      }

      if (alarmState.receiverActivated) {
        status = 'victory_pending';
        victoryDelay = 0.38;
        audio.playVictory();
        particles.spawn(currentLevel.receiver.x, currentLevel.receiver.y, {
          count: 26,
          color: '#18e66d',
          speedMax: 160,
          life: 0.65,
          size: 3.2
        });
      }

      particles.update(dt);
      syncHud();
    } else if (status === 'victory_pending') {
      victoryDelay -= dt;
      particles.update(dt);
      if (victoryDelay <= 0) {
        status = 'victory';
        stopLoop();
        audio.stopAmbience();
        const { totalScore, stars } = calculateScore({
          levelId: currentLevel.id,
          elapsedSec,
          moves,
          optimalMoves: currentLevel.optimalMoves
        });
        recordLevelCompletion(progress, currentLevel.id, totalScore, stars);
        saveProgress(progress);

        const hasNextLevel = LEVEL_DEFINITIONS.some((l) => l.id === currentLevel.id + 1);
        overlays.showVictory({
          score: totalScore,
          elapsedSec,
          stars,
          hasNextLevel
        });
      }
    }
  }

  function syncHud() {
    if (!currentLevel) return;
    const preview = calculateScore({
      levelId: currentLevel.id,
      elapsedSec,
      moves,
      optimalMoves: currentLevel.optimalMoves
    });
    const selectedMirror = currentLevel.mirrors.find((m) => m.id === selectedMirrorId) || null;

    hud.update({
      score: preview.totalScore,
      timeLimit: currentLevel.timeLimit,
      timeRemaining,
      elapsedSec,
      bounces: laserResult?.bounces ?? 0,
      moves,
      receiverActivated: status === 'victory_pending' || status === 'victory',
      selectedMirror,
      showHints: progress.settings.showHints
    });
  }

  function render() {
    if (!currentLevel) return;
    renderScene(ctx, currentLevel, laserResult, particles, animTime, selectedMirrorId);
  }

  return {
    startLevel,
    pauseGame,
    resumeGame,
    restartLevel,
    exitToMenu,
    selectMirror,
    rotateSelectedOrTarget,
    moveTargetMirror,
    toggleHint,
    getStatus: () => status,
    getCurrentLevel: () => currentLevel,
    getMirrors: () => currentLevel?.mirrors ?? []
  };
}
