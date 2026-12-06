import { degToRad, normalize, reflect } from './physics.js';
import { intersectRayCircle, intersectRayRect, intersectRaySegment } from './collision.js';
import { getMirrorSegment } from './mirror.js';

export const MAX_REFLECTIONS = 16;
export const MAX_RAY_LENGTH = 2200;
export const ORIGIN_OFFSET = 0.5;

/**
 * Deterministic laser raycaster.
 * Returns { segments, bounces, receiverHitId, hazardHitId, impactPoints }.
 * Both canvas rendering and game-state logic consume this exact result.
 */
export function traceLaserPath({ emitter, mirrors, blockers, receiver, roomBounds }) {
  if (!emitter || emitter.active === false) {
    return {
      segments: [],
      bounces: 0,
      receiverHitId: null,
      hazardHitId: null,
      impactPoints: []
    };
  }

  let origin = { x: emitter.x, y: emitter.y };
  let dir = normalize({
    x: Math.cos(degToRad(emitter.angleDeg)),
    y: Math.sin(degToRad(emitter.angleDeg))
  });

  const segments = [];
  const impactPoints = [];
  let bounces = 0;
  let receiverHitId = null;
  let hazardHitId = null;
  let lastMirrorId = null;

  for (let step = 0; step <= MAX_REFLECTIONS; step++) {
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
        const hit = intersectRaySegment(origin, dir, p1, p2);
        if (hit && (!bestHit || hit.t < bestHit.t)) {
          bestHit = { ...hit, type: 'wall', id: 'room-wall' };
        }
      }
    }

    // 2. Reflective mirrors
    for (const mirror of mirrors) {
      if (mirror.id === lastMirrorId) continue;
      const { p1, p2, normal } = getMirrorSegment(mirror);
      const hit = intersectRaySegment(origin, dir, p1, p2);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = { ...hit, normal, type: 'mirror', id: mirror.id };
      }
    }

    // 3. Blockers & hazards
    for (const blocker of blockers) {
      const hit = intersectRayRect(origin, dir, blocker);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = {
          ...hit,
          type: blocker.kind === 'hazard' ? 'hazard' : 'blocker',
          id: blocker.id
        };
      }
    }

    // 4. Target Receiver
    if (receiver) {
      const hit = intersectRayCircle(origin, dir, { x: receiver.x, y: receiver.y }, receiver.radius);
      if (hit && (!bestHit || hit.t < bestHit.t)) {
        bestHit = { ...hit, type: 'receiver', id: receiver.id };
      }
    }

    // No hit within MAX_RAY_LENGTH
    if (!bestHit || bestHit.t > MAX_RAY_LENGTH) {
      segments.push({
        x1: origin.x,
        y1: origin.y,
        x2: origin.x + dir.x * MAX_RAY_LENGTH,
        y2: origin.y + dir.y * MAX_RAY_LENGTH,
        hitType: 'none',
        hitId: null
      });
      break;
    }

    segments.push({
      x1: origin.x,
      y1: origin.y,
      x2: bestHit.x,
      y2: bestHit.y,
      hitType: bestHit.type,
      hitId: bestHit.id
    });

    impactPoints.push({
      x: bestHit.x,
      y: bestHit.y,
      type: bestHit.type
    });

    if (bestHit.type === 'mirror') {
      if (bounces >= MAX_REFLECTIONS) {
        break;
      }
      dir = reflect(dir, bestHit.normal);
      origin = {
        x: bestHit.x + dir.x * ORIGIN_OFFSET,
        y: bestHit.y + dir.y * ORIGIN_OFFSET
      };
      lastMirrorId = bestHit.id;
      bounces++;
    } else if (bestHit.type === 'receiver') {
      receiverHitId = bestHit.id;
      break;
    } else if (bestHit.type === 'hazard') {
      hazardHitId = bestHit.id;
      break;
    } else {
      break;
    }
  }

  return {
    segments,
    bounces,
    receiverHitId,
    hazardHitId,
    impactPoints
  };
}
