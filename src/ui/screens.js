export function createOverlaysUI({
  onResume,
  onRestart,
  onSettings,
  onMainMenu,
  onNextLevel
}) {
  const pauseOverlay = document.getElementById('overlay-pause');
  const victoryOverlay = document.getElementById('overlay-victory');
  const gameoverOverlay = document.getElementById('overlay-gameover');

  const victoryTitle = document.getElementById('victory-title');
  const victorySub = document.getElementById('victory-subtitle');
  const victoryScore = document.getElementById('victory-score');
  const victoryTime = document.getElementById('victory-time');
  const victoryStars = document.getElementById('victory-stars');
  const btnVictoryNext = document.getElementById('btn-victory-next');
  const gameoverReason = document.getElementById('gameover-reason');

  document.getElementById('btn-pause-resume')?.addEventListener('click', onResume);
  document.getElementById('btn-pause-restart')?.addEventListener('click', onRestart);
  document.getElementById('btn-pause-settings')?.addEventListener('click', onSettings);
  document.getElementById('btn-pause-menu')?.addEventListener('click', onMainMenu);

  document.getElementById('btn-victory-next')?.addEventListener('click', onNextLevel);
  document.getElementById('btn-victory-menu')?.addEventListener('click', onMainMenu);

  document.getElementById('btn-gameover-retry')?.addEventListener('click', onRestart);
  document.getElementById('btn-gameover-menu')?.addEventListener('click', onMainMenu);

  function hideAll() {
    pauseOverlay?.classList.add('hidden');
    victoryOverlay?.classList.add('hidden');
    gameoverOverlay?.classList.add('hidden');
  }

  function showPause() {
    hideAll();
    pauseOverlay?.classList.remove('hidden');
  }

  function showVictory({ score, elapsedSec, stars, hasNextLevel, isCampaignComplete }) {
    hideAll();
    if (victoryTitle) {
      victoryTitle.innerHTML = isCampaignComplete ? 'CAMPAIGN<br />COMPLETE!' : 'LEVEL<br />COMPLETE!';
    }
    if (victorySub) {
      victorySub.textContent = isCampaignComplete
        ? 'All 20 security sectors breached. Master Hacker certified!'
        : '';
      victorySub.classList.toggle('hidden', !isCampaignComplete);
    }
    if (victoryScore) victoryScore.textContent = String(score);
    if (victoryTime) victoryTime.textContent = `${Math.max(1, Math.round(elapsedSec))}s`;
    if (victoryStars) {
      const starEls = victoryStars.querySelectorAll('.star');
      starEls.forEach((el, idx) => {
        el.classList.toggle('earned', idx < stars);
      });
    }
    if (btnVictoryNext) {
      btnVictoryNext.classList.toggle('hidden', !hasNextLevel);
    }
    victoryOverlay?.classList.remove('hidden');
  }

  function showGameOver(reason) {
    hideAll();
    if (gameoverReason) {
      gameoverReason.textContent = reason || 'The alarm has been triggered!';
    }
    gameoverOverlay?.classList.remove('hidden');
  }

  return { hideAll, showPause, showVictory, showGameOver };
}
