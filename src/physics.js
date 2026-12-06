export const EPSILON = 1e-4;

export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad) {
  return (rad * 180) / Math.PI;
}

export function normalize(v) {
  const len = Math.hypot(v.x, v.y);
  if (len < 1e-9) {
    return { x: 1, y: 0 };
  }
  return { x: v.x / len, y: v.y / len };
}

export function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

export function add(a, b) {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v, s) {
  return { x: v.x * s, y: v.y * s };
}

/**
 * Computes normalized reflection vector: r = d - 2(d · n)n
 * Ensures normal faces against incoming ray direction d.
 */
export function reflect(dir, normal) {
  const d = normalize(dir);
  let n = normalize(normal);
  if (dot(d, n) > 0) {
    n = { x: -n.x, y: -n.y };
  }
  const dn = dot(d, n);
  return normalize({
    x: d.x - 2 * dn * n.x,
    y: d.y - 2 * dn * n.y
  });
}
