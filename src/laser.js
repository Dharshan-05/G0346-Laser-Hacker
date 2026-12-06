import { degToRad, normalize, reflect } from './physics.js';
import {
  distancePointToSegment,
  intersectRayCircle,
  intersectRayRect,
  intersectRaySegment
} from './collision.js';
import { getMirrorSegment } from './mirror.js';

export const MAX_REFLECTIONS = 16;
export const MAX_RAY_COUNT = 32;
export const MAX_RAY_LENGTH = 2200;
export const ORIGIN_OFFSET = 0.6;

/**
 * Deterministic multi-emitter & splitter laser raycaster.
 * Returns { segments, bounces, receiverHitIds, receiverHitId, hazardHitId, playerHit, impactPoints }.
 */
export function traceLaserPath({
  emitter,
  emitters,
  mirrors = [],
  splitters = [],
  blockers = [],
  doors = [],
  receiver,
  receivers,
  player = null,
  roomBounds
}) {
  const emitterList = emitters && emitters.length ? emitters : emitter ? [emitter] : [];
  const receiverList = receivers && receivers.length ? receivers : receiver ? [receiver] : [];

  const segments = [];
  const impactPoints = [];
  const receiverHitIds = new Set();
  let totalBounces = 0;
  let hazardHitId = null;
  let playerHit = false;

  const rayQueue = [];
  for (const em of emitterList) {
    if (!em || em.active === false) continue;
    rayQueue.push({
      origin: { x: em.x, y: em.y },
      dir: normalize({
        x: Math.cos(degToRad(em.angleDeg)),
        y: Math.sin(degToRad(em.angleDeg))
      }),
      depth: 0,
      ignoreId: null
    });
  }

  let processedRays = 0;

  while (rayQueue.length > 0 && processedRays < MAX_RAY_COUNT) {
    const ray = rayQueue.shift();
    processedRays++;

    let bestHit = null;

    // 1. Room boundary walls
    if (roomBounds) {
      const { x, y, width, height } = roomBounds;
      const wallSegs = [
        [{ x, y }, { x: x + width, y }],
        [{ x: x + width, y }, { x: x + width, y: y + height }],
        [{ x: x + width, y: y + height }, { x, y: y + height }],
        [{ x, y: y + height }, { x, y }]
      ];
      for (const [p1, p2] of wallSegs) {
        const hit = intersectRaySegment(ray.origin, ray.dir, p1, p2);
        if (hit && (!bestHit || hit.t < bestHit.t)) {
          bestHit = { ...hit, type: 'wall', id: 'room-wall' };
        }
      }
    }

    // 2. Reflective mirrors
    for (const mirror of mirrors) {
      if (mirror.id === ray.ignoreId) continue;
      const { p1, p2, normal } = getMirrorSegment(mirror);
      const hit = intersectRaySegment(ray.origin, ray.dir, p1, p2);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = { ...hit, normal, type: 'mirror', id: mirror.id };
      }
    }

    // 3. Laser splitters (reflect + transmit)
    for (const splitter of splitters) {
      if (splitter.id === ray.ignoreId) continue;
      const { p1, p2, normal } = getMirrorSegment(splitter);
      const hit = intersectRaySegment(ray.origin, ray.dir, p1, p2);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = { ...hit, normal, type: 'splitter', id: splitter.id };
      }
    }

    // 4. Active Blockers & Hazards
    for (const blocker of blockers) {
      if (blocker.disabled) continue;
      const hit = intersectRayRect(ray.origin, ray.dir, blocker);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = {
          ...hit,
          type: blocker.kind === 'hazard' ? 'hazard' : 'blocker',
          id: blocker.id
        };
      }
    }

    // 5. Closed Doors
    for (const door of doors) {
      if (door.open) continue;
      const hit = intersectRayRect(ray.origin, ray.dir, door);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = { ...hit, type: 'blocker', id: door.id };
      }
    }

    // 6. Target Receivers
    for (const rec of receiverList) {
      const hit = intersectRayCircle(ray.origin, ray.dir, { x: rec.x, y: rec.y }, rec.radius);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = { ...hit, type: 'receiver', id: rec.id };
      }
    }

    const endX = bestHit && bestHit.t <= MAX_RAY_LENGTH ? bestHit.x : ray.origin.x + ray.dir.x * MAX_RAY_LENGTH;
    const endY = bestHit && bestHit.t <= MAX_RAY_LENGTH ? bestHit.y : ray.origin.y + ray.dir.y * MAX_RAY_LENGTH;

    const seg = {
      x1: ray.origin.x,
      y1: ray.origin.y,
      x2: endX,
      y2: endY,
      hitType: bestHit ? bestHit.type : 'none',
      hitId: bestHit ? bestHit.id : null
    };
    segments.push(seg);

    // Check if player touches this beam segment
    if (player) {
      const dist = distancePointToSegment(player.x, player.y, seg.x1, seg.y1, seg.x2, seg.y2);
      if (dist < player.radius * 0.65) {
        playerHit = true;
      }
    }

    if (!bestHit || bestHit.t > MAX_RAY_LENGTH) {
      continue;
    }

    impactPoints.push({
      x: bestHit.x,
      y: bestHit.y,
      type: bestHit.type
    });

    if (bestHit.type === 'mirror') {
      if (ray.depth < MAX_REFLECTIONS) {
        const refl = reflect(ray.dir, bestHit.normal);
        totalBounces++;
        rayQueue.push({
          origin: {
            x: bestHit.x + refl.x * ORIGIN_OFFSET,
            y: bestHit.y + refl.y * ORIGIN_OFFSET
          },
          dir: refl,
          depth: ray.depth + 1,
          ignoreId: bestHit.id
        });
      }
    } else if (bestHit.type === 'splitter') {
      if (ray.depth < MAX_REFLECTIONS) {
        const refl = reflect(ray.dir, bestHit.normal);
        totalBounces++;
        // Reflected ray
        rayQueue.push({
          origin: {
            x: bestHit.x + refl.x * ORIGIN_OFFSET,
            y: bestHit.y + refl.y * ORIGIN_OFFSET
          },
          dir: refl,
          depth: ray.depth + 1,
          ignoreId: bestHit.id
        });
        // Transmitted ray (straight through)
        rayQueue.push({
          origin: {
            x: bestHit.x + ray.dir.x * ORIGIN_OFFSET,
            y: bestHit.y + ray.dir.y * ORIGIN_OFFSET
          },
          dir: ray.dir,
          depth: ray.depth + 1,
          ignoreId: bestHit.id
        });
      }
    } else if (bestHit.type === 'receiver') {
      receiverHitIds.add(bestHit.id);
    } else if (bestHit.type === 'hazard') {
      hazardHitId = bestHit.id;
    }
  }

  const hitArr = Array.from(receiverHitIds);
  return {
    segments,
    bounces: totalBounces,
    receiverHitIds: hitArr,
    receiverHitId: hitArr[0] ?? null,
    hazardHitId,
    playerHit,
    impactPoints
  };
}
