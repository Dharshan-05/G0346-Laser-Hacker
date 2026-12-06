import test from 'node:test';
import assert from 'node:assert/strict';
import { reflect, normalize } from '../src/physics.js';
import { traceLaserPath, MAX_REFLECTIONS } from '../src/laser.js';
import { createMirror } from '../src/mirror.js';
import { createBlocker } from '../src/blocker.js';

test('reflect() computes exact normalized reflection r = d - 2(d·n)n', () => {
  // Horizontal ray hitting 45-degree mirror -> vertical downward ray
  const d = { x: 1, y: 0 };
  const n = normalize({ x: -1, y: 1 });
  const r = reflect(d, n);
  assert.ok(Math.abs(r.x) < 1e-6);
  assert.ok(Math.abs(r.y - 1) < 1e-6);

  // Opposite normal orientation produces identical reflection
  const r2 = reflect(d, { x: -n.x, y: -n.y });
  assert.ok(Math.abs(r2.x - r.x) < 1e-6);
  assert.ok(Math.abs(r2.y - r.y) < 1e-6);
});

test('traceLaserPath() handles single and multi-bounce reflections and receiver detection', () => {
  const emitter = { x: 50, y: 100, angleDeg: 0, active: true };
  const mirrors = [
    createMirror({ id: 'm1', x: 200, y: 100, length: 80, angleDeg: 45 }),
    createMirror({ id: 'm2', x: 200, y: 300, length: 80, angleDeg: 45 })
  ];
  const receiver = { id: 'rec', x: 400, y: 300, radius: 20 };

  const res = traceLaserPath({
    emitter,
    mirrors,
    blockers: [],
    receiver,
    roomBounds: { x: 0, y: 0, width: 800, height: 600 }
  });

  assert.equal(res.bounces, 2);
  assert.equal(res.receiverHitId, 'rec');
  assert.equal(res.segments.length, 3);
});

test('traceLaserPath() stops at blockers and detects hazards', () => {
  const emitter = { x: 50, y: 100, angleDeg: 0, active: true };
  const wall = createBlocker({ id: 'w1', x: 150, y: 60, width: 40, height: 80, kind: 'wall' });
  const receiver = { id: 'rec', x: 400, y: 100, radius: 20 };

  const blocked = traceLaserPath({
    emitter,
    mirrors: [],
    blockers: [wall],
    receiver,
    roomBounds: { x: 0, y: 0, width: 800, height: 600 }
  });
  assert.equal(blocked.receiverHitId, null);
  assert.equal(blocked.segments.length, 1);
  assert.ok(Math.abs(blocked.segments[0].x2 - 150) < 1e-3);

  const hazard = createBlocker({ id: 'h1', x: 150, y: 60, width: 40, height: 80, kind: 'hazard' });
  const hazRes = traceLaserPath({
    emitter,
    mirrors: [],
    blockers: [hazard],
    receiver,
    roomBounds: { x: 0, y: 0, width: 800, height: 600 }
  });
  assert.equal(hazRes.hazardHitId, 'h1');
});

test('traceLaserPath() enforces MAX_REFLECTIONS against infinite bounce loops', () => {
  const emitter = { x: 200, y: 200, angleDeg: 0, active: true };
  const mirrors = [
    createMirror({ id: 'left', x: 100, y: 200, length: 120, angleDeg: 90 }),
    createMirror({ id: 'right', x: 300, y: 200, length: 120, angleDeg: 90 })
  ];
  const res = traceLaserPath({
    emitter,
    mirrors,
    blockers: [],
    receiver: null,
    roomBounds: { x: 0, y: 0, width: 800, height: 600 }
  });
  assert.equal(res.bounces, MAX_REFLECTIONS);
});
