export function createBlocker(config) {
  const blocker = {
    id: config.id,
    x: config.x,
    y: config.y,
    width: config.width,
    height: config.height,
    kind: config.kind || 'wall', // 'wall' | 'moving' | 'hazard'
    speed: config.speed || 0,
    path: config.path ? config.path.map((p) => ({ ...p })) : null,
    segmentIndex: 0,
    segmentProgress: 0,
    direction: 1
  };
  if (blocker.kind === 'moving' && blocker.path && blocker.path.length >= 2) {
    blocker.x = blocker.path[0].x;
    blocker.y = blocker.path[0].y;
  }
  return blocker;
}

/**
 * Updates moving blockers deterministically along their waypoint paths using delta-time (seconds).
 */
export function updateBlockers(blockers, dt) {
  for (const b of blockers) {
    if (b.kind !== 'moving' || !b.path || b.path.length < 2 || b.speed <= 0) {
      continue;
    }

    let remainingDist = b.speed * dt;
    let safety = 0;

    while (remainingDist > 0 && safety < 8) {
      safety++;
      const fromIdx = b.segmentIndex;
      const toIdx = fromIdx + b.direction;

      if (toIdx < 0 || toIdx >= b.path.length) {
        b.direction *= -1;
        continue;
      }

      const pA = b.path[fromIdx];
      const pB = b.path[toIdx];
      const segDx = pB.x - pA.x;
      const segDy = pB.y - pA.y;
      const segLen = Math.hypot(segDx, segDy);

      if (segLen < 1e-6) {
        b.segmentIndex = toIdx;
        b.segmentProgress = 0;
        continue;
      }

      const distLeftOnSeg = (1 - b.segmentProgress) * segLen;
      if (remainingDist >= distLeftOnSeg) {
        remainingDist -= distLeftOnSeg;
        b.segmentIndex = toIdx;
        b.segmentProgress = 0;
        if (b.segmentIndex === 0 || b.segmentIndex === b.path.length - 1) {
          b.direction *= -1;
        }
      } else {
        b.segmentProgress += remainingDist / segLen;
        remainingDist = 0;
      }

      const currFrom = b.path[b.segmentIndex];
      const currTo = b.path[b.segmentIndex + b.direction] || currFrom;
      b.x = currFrom.x + (currTo.x - currFrom.x) * b.segmentProgress;
      b.y = currFrom.y + (currTo.y - currFrom.y) * b.segmentProgress;
    }
  }
}
