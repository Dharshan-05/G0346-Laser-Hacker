import { degToRad, normalize } from './physics.js';

export function createMirror(config) {
  return {
    id: config.id,
    x: config.x,
    y: config.y,
    length: config.length ?? 74,
    angleDeg: config.angleDeg ?? 45,
    movable: Boolean(config.movable),
    rotatable: config.rotatable !== false,
    bounds: config.bounds ?? { minX: 80, maxX: 880, minY: 70, maxY: 510 },
    selected: false
  };
}

/**
 * Returns the mirror line segment endpoints (p1, p2) and unit surface normal.
 * angleDeg = 0 means horizontal mirror; 45 means tilted / or \ depending on sign.
 */
export function getMirrorSegment(mirror) {
  const rad = degToRad(mirror.angleDeg);
  const half = mirror.length / 2;
  const tx = Math.cos(rad);
  const ty = Math.sin(rad);

  const p1 = {
    x: mirror.x - tx * half,
    y: mirror.y - ty * half
  };
  const p2 = {
    x: mirror.x + tx * half,
    y: mirror.y + ty * half
  };
  const normal = normalize({ x: -ty, y: tx });

  return { p1, p2, normal };
}

export function rotateMirror(mirror, deltaDeg) {
  if (!mirror || !mirror.rotatable) return false;
  mirror.angleDeg = ((mirror.angleDeg + deltaDeg) % 360 + 360) % 360;
  return true;
}

export function moveMirror(mirror, x, y) {
  if (!mirror || !mirror.movable) return false;
  const { minX, maxX, minY, maxY } = mirror.bounds;
  mirror.x = Math.max(minX, Math.min(maxX, x));
  mirror.y = Math.max(minY, Math.min(maxY, y));
  return true;
}
