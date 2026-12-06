import { getDefaultProgress, loadProgress, saveProgress } from './state.js';
import { createAudioEngine } from './audio.js';
import { createMenuUI } from './ui/menu.js';
import { createHudUI } from './ui/hud.js';
import { createOverlaysUI } from './ui/screens.js';
import { createGameController } from './game.js';
import { attachInputHandlers } from './input.js';

function bootstrap() {
  const progress = loadProgress();
  const audio = createAudioEngine(progress.settings);
  const canvas = document.getElementById('game-canvas');

  let game = null;
  let menu = null;

  const hud = createHudUI({
    onPause: () => {
      audio.playClick();
      game?.pauseGame();
    },
    onRestart: () => {
      audio.playClick();
      game?.restartLevel();
    },
    onRotateSelected: (deltaDeg) => {
      game?.rotateSelectedOrTarget(null, deltaDeg);
    }
  });

  const overlays = createOverlaysUI({
    onResume: () => {
      audio.playClick();
      game?.resumeGame();
    },
    onRestart: () => {
      audio.playClick();
      game?.restartLevel();
    },
    onSettings: () => {
      audio.playClick();
      menu?.openSettingsFromGame();
    },
    onMainMenu: () => {
      audio.playClick();
      game?.exitToMenu();
    },
    onNextLevel: () => {
      audio.playClick();
      const cur = game?.getCurrentLevel();
      const nextId = cur ? cur.id + 1 : 1;
      game?.startLevel(nextId);
    }
  });

  menu = createMenuUI({
    progress,
    audio,
    onPlay: () => {
      const highestUnlocked = Math.max(...progress.unlockedLevels);
      menu.showScreen('game');
      game.startLevel(highestUnlocked > 1 && !progress.completedLevels.includes(highestUnlocked) ? highestUnlocked : 1);
    },
    onSelectLevel: (levelId) => {
      menu.showScreen('game');
      game.startLevel(levelId);
    },
    onSettingsChanged: () => {
      saveProgress(progress);
      audio.updateSettings(progress.settings);
      menu.syncSettingsUI();
    },
    onResetProgress: () => {
      const fresh = getDefaultProgress();
      progress.unlockedLevels = fresh.unlockedLevels;
      progress.completedLevels = fresh.completedLevels;
      progress.bestScores = fresh.bestScores;
      progress.bestStars = fresh.bestStars;
      progress.settings = fresh.settings;
      saveProgress(progress);
      audio.updateSettings(progress.settings);
    }
  });

  game = createGameController({
    canvas,
    progress,
    audio,
    hud,
    overlays,
    onExitToMenu: () => {
      menu.showScreen('menu');
    }
  });

  attachInputHandlers({
    canvas,
    getMirrors: () => game.getMirrors(),
    onSelectMirror: (id) => game.selectMirror(id),
    onRotateMirror: (id, deg) => game.rotateSelectedOrTarget(id, deg),
    onMoveMirror: (id, x, y) => game.moveTargetMirror(id, x, y),
    onTogglePause: () => {
      const st = game.getStatus();
      if (st === 'playing') game.pauseGame();
      else if (st === 'paused') game.resumeGame();
    },
    onToggleHint: () => game.toggleHint()
  });

  // Expose minimal read-only debug/QA hook for automated verification if needed
  window.__G0346_GAME__ = {
    getStatus: () => game.getStatus(),
    getCurrentLevel: () => game.getCurrentLevel(),
    getProgress: () => progress
  };
}

bootstrap();
