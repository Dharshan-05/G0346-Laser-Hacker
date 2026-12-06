import { distancePointToSegment } from './collision.js';
import { getMirrorSegment } from './mirror.js';
import { clearMovementKeys, setKeyState } from './movement.js';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './renderer.js';

export function clientToCanvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / CANVAS_WIDTH, rect.height / CANVAS_HEIGHT);
  const drawW = CANVAS_WIDTH * scale;
  const drawH = CANVAS_HEIGHT * scale;
  const offsetX = rect.left + (rect.width - drawW) / 2;
  const offsetY = rect.top + (rect.height - drawH) / 2;

  return {
    x: (clientX - offsetX) / scale,
    y: (clientY - offsetY) / scale
  };
}

export function attachInputHandlers({
  canvas,
  movementInput,
  canMove,
  getInteractives,
  onSelectMirror,
  onRotateMirror,
  onMoveMirror,
  onInteract,
  onRestart,
  onTogglePause,
  onToggleHint
}) {
  let draggingMirrorId = null;

  function findInteractiveAt(pt) {
    const items = getInteractives();
    let best = null;
    let bestDist = 28;
    for (const m of items) {
      const { p1, p2 } = getMirrorSegment(m);
      const d = distancePointToSegment(pt.x, pt.y, p1.x, p1.y, p2.x, p2.y);
      if (d <= bestDist) {
        bestDist = d;
        best = m;
      }
    }
    return best;
  }

  function onPointerDown(e) {
    if (!canMove()) return;
    const pt = clientToCanvasPoint(canvas, e.clientX, e.clientY);
    const hit = findInteractiveAt(pt);

    if (e.button === 2) {
      e.preventDefault();
      if (hit) {
        onSelectMirror(hit.id);
        onRotateMirror(hit.id, 15);
      } else {
        onRotateMirror(null, 15);
      }
      return;
    }

    if (hit) {
      onSelectMirror(hit.id);
      if (hit.movable) {
        draggingMirrorId = hit.id;
        canvas.setPointerCapture?.(e.pointerId);
      }
    } else {
      onSelectMirror(null);
    }
  }

  function onPointerMove(e) {
    if (!draggingMirrorId || !canMove()) return;
    const pt = clientToCanvasPoint(canvas, e.clientX, e.clientY);
    onMoveMirror(draggingMirrorId, pt.x, pt.y);
  }

  function onPointerUp(e) {
    if (draggingMirrorId) {
      draggingMirrorId = null;
      canvas.releasePointerCapture?.(e.pointerId);
    }
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      if (canMove()) e.preventDefault();
    }

    if (setKeyState(movementInput, e.key, true)) {
      return;
    }

    if (e.repeat) return;
    const key = e.key.toLowerCase();

    if (key === 'escape') {
      onTogglePause();
    } else if (key === 'q') {
      onRotateMirror(null, -15);
    } else if (key === 'e') {
      onRotateMirror(null, 15);
    } else if (key === 'f' || e.key === ' ') {
      onInteract();
    } else if (key === 'r') {
      onRestart();
    } else if (key === 'h') {
      onToggleHint();
    }
  }

  function onKeyUp(e) {
    setKeyState(movementInput, e.key, false);
  }

  function onBlur() {
    clearMovementKeys(movementInput);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  return () => {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('contextmenu', onContextMenu);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
  };
}
