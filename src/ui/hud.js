import { TOTAL_LEVELS } from '../levelManager.js';

export function createHudUI({ onPause, onRestart, onRotateSelected, onInteract }) {
  const elLevel = document.getElementById('hud-level');
  const elScore = document.getElementById('hud-score');
  const elTimer = document.getElementById('hud-timer');
  const elSecurity = document.getElementById('hud-security-badge');
  const elObjective = document.getElementById('hud-objective-text');
  const elSector = document.getElementById('hud-sector-name');
  const elHintPanel = document.getElementById('hud-hint-panel');
  const elHintText = document.getElementById('hud-hint-text');
  const elBounces = document.getElementById('hud-bounces');
  const elMoves = document.getElementById('hud-moves');
  const elReceiver = document.getElementById('hud-receiver-state');

  const elMirrorBar = document.getElementById('mirror-controls-bar');
  const elMirrorLabel = document.getElementById('selected-mirror-label');
  const elInteractBtn = document.getElementById('btn-mobile-interact');

  document.getElementById('btn-hud-pause')?.addEventListener('click', onPause);
  document.getElementById('btn-hud-restart')?.addEventListener('click', onRestart);
  document.getElementById('btn-rotate-ccw')?.addEventListener('click', () => onRotateSelected(-15));
  document.getElementById('btn-rotate-fine-ccw')?.addEventListener('click', () => onRotateSelected(-5));
  document.getElementById('btn-rotate-fine-cw')?.addEventListener('click', () => onRotateSelected(5));
  document.getElementById('btn-rotate-cw')?.addEventListener('click', () => onRotateSelected(15));

  function setLevelMeta(level, showHints) {
    const total = String(TOTAL_LEVELS).padStart(2, '0');
    if (elLevel) elLevel.innerHTML = `<em class="text-red">${level.code}</em> / ${total}`;
    if (elObjective) elObjective.textContent = level.objective;
    if (elSector) elSector.textContent = `${level.stage} • ${level.title}`;
    if (elHintText) elHintText.textContent = level.hint;
    if (elHintPanel) elHintPanel.classList.toggle('hidden', !showHints);
  }

  function update({
    score,
    timeLimit,
    timeRemaining,
    bounces,
    moves,
    receiverActivated,
    selectedMirror,
    nearbyInteractable,
    showHints
  }) {
    if (elScore) elScore.textContent = String(score);
    if (elTimer) {
      if (timeLimit === null) {
        elTimer.textContent = '∞';
      } else {
        const secs = Math.max(0, Math.ceil(timeRemaining));
        elTimer.textContent = `${secs}s`;
      }
    }
    if (elBounces) elBounces.textContent = String(bounces);
    if (elMoves) elMoves.textContent = String(moves);

    if (elSecurity) {
      elSecurity.textContent = receiverActivated ? 'SECURITY: DISARMED' : 'SECURITY: ARMED';
      elSecurity.classList.toggle('disarmed', receiverActivated);
      elSecurity.classList.toggle('armed', !receiverActivated);
    }

    if (elReceiver) {
      elReceiver.textContent = receiverActivated ? 'DISARMED' : 'LOCKED';
      elReceiver.classList.toggle('text-green', receiverActivated);
      elReceiver.classList.toggle('text-red', !receiverActivated);
    }

    if (elHintPanel) {
      elHintPanel.classList.toggle('hidden', !showHints);
    }

    if (elInteractBtn) {
      elInteractBtn.disabled = !nearbyInteractable;
      elInteractBtn.textContent = nearbyInteractable ? nearbyInteractable.label : '[F] INTERACT';
    }

    if (elMirrorBar && elMirrorLabel) {
      if (selectedMirror) {
        elMirrorBar.classList.remove('hidden');
        const deg = Math.round(selectedMirror.angleDeg);
        const tag = selectedMirror.kind === 'splitter' ? 'SPLITTER' : selectedMirror.id.toUpperCase();
        elMirrorLabel.textContent = `${tag} • ${deg}°${selectedMirror.movable ? ' (DRAG)' : ''}`;
      } else {
        elMirrorBar.classList.add('hidden');
      }
    }
  }

  return { setLevelMeta, update };
}
