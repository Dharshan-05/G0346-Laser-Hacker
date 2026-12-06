import { degToRad, normalize } from './physics.js';
import { intersectRayRect } from './collision.js';

export function createCamera(config) {
  return {
    id: config.id,
    x: config.x,
    y: config.y,
    baseAngleDeg: config.baseAngleDeg ?? 90,
    sweepDeg: config.sweepDeg ?? 45,
    sweepSpeed: config.sweepSpeed ?? 1.2,
    fovDeg: config.fovDeg ?? 48,
    range: config.range ?? 220,
    phase: config.phase ?? 0,
    currentAngleDeg: config.baseAngleDeg ?? 90,
    active: config.active !== false
  };
}

export function updateCameras(cameras, dt) {
  for (const cam of cameras) {
    if (!cam.active) continue;
    cam.phase += dt * cam.sweepSpeed;
    cam.currentAngleDeg = cam.baseAngleDeg + Math.sin(cam.phase) * cam.sweepDeg;
  }
}

/**
 * Checks whether the player is inside an active camera's FOV cone
 * and not occluded by any solid wall/blocker.
 */
export function isPlayerDetectedByCamera(cam, player, blockers = [], doors = []) {
  if (!cam.active) return false;

  const dx = player.x - cam.x;
  const dy = player.y - cam.y;
  const dist = Math.hypot(dx, dy);
  if (dist > cam.range + player.radius * 0.5) return false;
  if (dist < 1e-3) return true;

  const camRad = degToRad(cam.currentAngleDeg);
  const camDir = { x: Math.cos(camRad), y: Math.sin(camRad) };
  const toPlayer = normalize({ x: dx, y: dy });

  const dotVal = Math.max(-1, Math.min(1, camDir.x * toPlayer.x + camDir.y * toPlayer.y));
  const angleBetweenDeg = (Math.acos(dotVal) * 180) / Math.PI;
  if (angleBetweenDeg > cam.fovDeg / 2) return false;

  // Line-of-sight occlusion check against solid walls & closed doors
  const origin = { x: cam.x, y: cam.y };
  for (const b of blockers) {
    if (b.kind === 'hazard' || b.disabled) continue;
    const hit = intersectRayRect(origin, toPlayer, b);
    if (hit && hit.t < dist - 2) return false;
  }
  for (const d of doors) {
    if (d.open) continue;
    const hit = intersectRayRect(origin, toPlayer, d);
    if (hit && hit.t < dist - 2) return false;
  }

  return true;
}
