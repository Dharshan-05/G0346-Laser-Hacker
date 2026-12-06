import { LEVEL_DEFINITIONS, loadLevelInstance } from './levels.js';
import { getNextLevelId, TOTAL_LEVELS } from './levelManager.js';
import { updateBlockers } from './blocker.js';
import { isPlayerDetectedByCamera, updateCameras } from './camera.js';
import { traceLaserPath } from './laser.js';
import { moveMirror, rotateMirror } from './mirror.js';
import { clearMovementKeys, updatePlayerMovement } from './movement.js';
import { createPlayer } from './player.js';
import { findNearbyInteractable, isPlayerInsideExit } from './receiver.js';
import { evaluateAlarmState } from './alarm.js';
import { calculateScore, recordLevelCompletion, saveProgress } from './state.js';
import { renderScene } from './renderer.js';
import { createParticleSystem } from './particles.js';

export function createGameController({
  canvas,
  movementInput,
  progress,
  audio,
  hud,
  overlays,
  onExitToMenu
}) {
  const ctx = canvas.getContext('2d');
  const particles = createParticleSystem();

  let currentLevel = null;
  let player = null;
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

  function getInteractiveOptics() {
    if (!currentLevel) return [];
    return [...(currentLevel.mirrors || []), ...(currentLevel.splitters || [])];
  }

  function startLevel(levelId) {
    stopLoop();
    clearMovementKeys(movementInput);
    currentLevel = loadLevelInstance(levelId);
    player = createPlayer(currentLevel.playerSpawn);
    selectedMirrorId = getInteractiveOptics()[0]?.id ?? null;
    elapsedSec = 0;
    timeRemaining = currentLevel.timeLimit ?? 0;
    moves = 0;
    victoryDelay = 0;
    status = 'playing';
    particles.clear();

    overlays.hideAll();
    hud.setLevelMeta(currentLevel, progress.settings.showHints);

    laserResult = traceLaserPath({ ...currentLevel, player });
    syncHud();
    render();
    audio.startAmbience();
    startLoop();
  }

  function pauseGame() {
    if (status !== 'playing') return;
    status = 'paused';
    clearMovementKeys(movementInput);
    stopLoop();
    audio.stopAmbience();
    overlays.showPause();
  }

  function resumeGame() {
    if (status !== 'paused') return;
    status = 'playing';
    clearMovementKeys(movementInput);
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
    clearMovementKeys(movementInput);
    stopLoop();
    audio.stopAmbience();
    overlays.hideAll();
    onExitToMenu();
  }

  function selectMirror(mirrorId) {
    if (status !== 'playing' || !currentLevel) return;
    const optics = getInteractiveOptics();
    if (mirrorId && optics.some((m) => m.id === mirrorId)) {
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
    const optics = getInteractiveOptics();
    const targetId = mirrorId || selectedMirrorId || optics[0]?.id;
    const mirror = optics.find((m) => m.id === targetId);
    if (!mirror) return;

    selectedMirrorId = mirror.id;
    if (rotateMirror(mirror, deltaDeg)) {
      moves++;
      audio.playRotate();
      laserResult = traceLaserPath({ ...currentLevel, player });
      particles.spawn(mirror.x, mirror.y, { count: 5, color: '#9be8ff', speedMax: 70, life: 0.3 });
      syncHud();
    }
  }

  function moveTargetMirror(mirrorId, x, y) {
    if (status !== 'playing' || !currentLevel) return;
    const mirror = getInteractiveOptics().find((m) => m.id === mirrorId);
    if (!mirror) return;
    if (moveMirror(mirror, x, y)) {
      laserResult = traceLaserPath({ ...currentLevel, player });
      syncHud();
    }
  }

  function interactNearby() {
    if (status !== 'playing' || !currentLevel || !player) return;
    const nearby = findNearbyInteractable(player, currentLevel);
    if (!nearby) return;

    if (nearby.type === 'terminal' && !nearby.target.activated) {
      nearby.target.activated = true;
      for (const doorId of nearby.target.opensDoors || []) {
        const door = currentLevel.doors.find((d) => d.id === doorId);
        if (door) door.open = true;
      }
      for (const camId of nearby.target.disablesCameras || []) {
        const cam = currentLevel.cameras.find((c) => c.id === camId);
        if (cam) cam.active = false;
      }
      audio.playSelect();
      particles.spawn(nearby.target.x, nearby.target.y, { count: 16, color: '#38d2ff', speedMax: 120, life: 0.45 });
      laserResult = traceLaserPath({ ...currentLevel, player });
      syncHud();
    } else if (nearby.type === 'exit' && currentLevel.exit?.unlocked) {
      triggerVictory();
    }
  }

  function triggerVictory() {
    if (status !== 'playing') return;
    status = 'victory_pending';
    clearMovementKeys(movementInput);
    victoryDelay = 0.35;
    audio.playVictory();
    const target = currentLevel.exit || currentLevel.receivers[0];
    if (target) {
      particles.spawn(target.x + (target.width ? target.width / 2 : 0), target.y + (target.height ? target.height / 2 : 0), {
        count: 28,
        color: '#18e66d',
        speedMax: 170,
        life: 0.65,
        size: 3.2
      });
    }
  }

  function toggleHint() {
    progress.settings.showHints = !progress.settings.showHints;
    saveProgress(progress);
    syncHud();
  }

  function update(dt) {
    if (!currentLevel || !player) return;
    animTime += dt;

    if (status === 'playing') {
      elapsedSec += dt;
      if (currentLevel.timeLimit !== null) {
        timeRemaining = Math.max(0, timeRemaining - dt);
      }

      updatePlayerMovement(player, movementInput, dt, {
        roomBounds: currentLevel.roomBounds,
        blockers: currentLevel.blockers,
        doors: currentLevel.doors
      });
      updateBlockers(currentLevel.blockers, dt);
      updateCameras(currentLevel.cameras, dt);

      laserResult = traceLaserPath({ ...currentLevel, player });

      if (Math.random() < 0.35 && laserResult.impactPoints.length > 0) {
        const pt = laserResult.impactPoints[laserResult.impactPoints.length - 1];
        particles.spawn(pt.x, pt.y, {
          count: 1,
          color: pt.type === 'receiver' ? '#18e66d' : '#ff3b4a',
          speedMax: 55,
          life: 0.25
        });
      }

      const cameraDetected = (currentLevel.cameras || []).some((cam) =>
        isPlayerDetectedByCamera(cam, player, currentLevel.blockers, currentLevel.doors)
      );

      const alarmState = evaluateAlarmState({
        laserResult,
        receivers: currentLevel.receivers,
        cameraDetected,
        timeRemaining,
        timeLimit: currentLevel.timeLimit
      });

      if (alarmState.alarmTriggered) {
        status = 'gameover';
        clearMovementKeys(movementInput);
        stopLoop();
        audio.stopAmbience();
        audio.playAlarm();
        overlays.showGameOver(alarmState.failureReason);
        syncHud();
        return;
      }

      if (currentLevel.exit) {
        currentLevel.exit.unlocked = alarmState.receiverActivated;
        if (currentLevel.exit.unlocked && isPlayerInsideExit(player, currentLevel.exit)) {
          triggerVictory();
        }
      } else if (alarmState.receiverActivated) {
        triggerVictory();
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
        recordLevelCompletion(progress, currentLevel.id, totalScore, stars, elapsedSec);
        saveProgress(progress);

        const nextId = getNextLevelId(currentLevel.id);
        overlays.showVictory({
          levelId: currentLevel.id,
          totalLevels: TOTAL_LEVELS,
          score: totalScore,
          elapsedSec,
          stars,
          hasNextLevel: nextId !== null,
          isCampaignComplete: currentLevel.id === TOTAL_LEVELS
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
    const selectedMirror = getInteractiveOptics().find((m) => m.id === selectedMirrorId) || null;
    const nearby = findNearbyInteractable(player, currentLevel);
    const allHit = (currentLevel.receivers || []).every((r) => (laserResult?.receiverHitIds || []).includes(r.id));

    hud.update({
      score: preview.totalScore,
      timeLimit: currentLevel.timeLimit,
      timeRemaining,
      elapsedSec,
      bounces: laserResult?.bounces ?? 0,
      moves,
      receiverActivated: allHit,
      selectedMirror,
      nearbyInteractable: nearby,
      showHints: progress.settings.showHints
    });
  }

  function render() {
    if (!currentLevel || !player) return;
    const nearby = status === 'playing' ? findNearbyInteractable(player, currentLevel) : null;
    renderScene(ctx, currentLevel, player, laserResult, particles, animTime, selectedMirrorId, nearby);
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
    interactNearby,
    toggleHint,
    getStatus: () => status,
    getCurrentLevel: () => currentLevel,
    getPlayer: () => player,
    getMirrors: getInteractiveOptics
  };
}
