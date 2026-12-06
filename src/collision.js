import { EPSILON, normalize } from './physics.js';

/**
 * Ray-Segment intersection.
 * Ray: origin + t * dir (t > EPSILON)
 * Segment: p1 + u * (p2 - p1) (0 <= u <= 1)
 */
export function intersectRaySegment(origin, dir, p1, p2) {
  const rdx = dir.x;
  const rdy = dir.y;
  const sdx = p2.x - p1.x;
  const sdy = p2.y - p1.y;

  const denom = rdx * sdy - rdy * sdx;
  if (Math.abs(denom) < 1e-8) {
    return null;
  }

  const qpx = p1.x - origin.x;
  const qpy = p1.y - origin.y;

  const t = (qpx * sdy - qpy * sdx) / denom;
  const u = (qpx * rdy - qpy * rdx) / denom;

  if (t > EPSILON && u >= -1e-4 && u <= 1 + 1e-4) {
    const segLen = Math.hypot(sdx, sdy) || 1;
    const nx = -sdy / segLen;
    const ny = sdx / segLen;
    return {
      t,
      x: origin.x + t * rdx,
      y: origin.y + t * rdy,
      normal: normalize({ x: nx, y: ny })
    };
  }
  return null;
}

/**
 * Ray-AABB intersection against an axis-aligned rectangle { x, y, width, height }.
 */
export function intersectRayRect(origin, dir, rect) {
  const { x, y, width, height } = rect;
  const corners = [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height }
  ];

  let closest = null;
  for (let i = 0; i < 4; i++) {
    const p1 = corners[i];
    const p2 = corners[(i + 1) % 4];
    const hit = intersectRaySegment(origin, dir, p1, p2);
    if (hit && (!closest || hit.t < closest.t)) {
      closest = hit;
    }
  }
  return closest;
}

/**
 * Ray-Circle intersection for circular receivers/nodes.
 */
export function intersectRayCircle(origin, dir, center, radius) {
  const fx = origin.x - center.x;
  const fy = origin.y - center.y;
  const a = dir.x * dir.x + dir.y * dir.y;
  const b = 2 * (fx * dir.x + fy * dir.y);
  const c = fx * fx + fy * fy - radius * radius;

  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);

  let t = null;
  if (t1 > EPSILON) t = t1;
  else if (t2 > EPSILON) t = t2;
  if (t === null) return null;

  const hx = origin.x + t * dir.x;
  const hy = origin.y + t * dir.y;
  return {
    t,
    x: hx,
    y: hy,
    normal: normalize({ x: hx - center.x, y: hy - center.y })
  };
}

export function distancePointToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
