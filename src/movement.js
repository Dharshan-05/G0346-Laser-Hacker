export function createMovementInputState() {
  return {
    up: false,
    down: false,
    left: false,
    right: false
  };
}

export function setKeyState(inputState, keyOrCode, pressed) {
  switch (keyOrCode) {
    case 'w':
    case 'W':
    case 'ArrowUp':
      inputState.up = pressed;
      return true;
    case 's':
    case 'S':
    case 'ArrowDown':
      inputState.down = pressed;
      return true;
    case 'a':
    case 'A':
    case 'ArrowLeft':
      inputState.left = pressed;
      return true;
    case 'd':
    case 'D':
    case 'ArrowRight':
      inputState.right = pressed;
      return true;
    default:
      return false;
  }
}

export function clearMovementKeys(inputState) {
  inputState.up = false;
  inputState.down = false;
  inputState.left = false;
  inputState.right = false;
}

export function getNormalizedMoveVector(inputState) {
  let dx = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0);
  let dy = (inputState.down ? 1 : 0) - (inputState.up ? 1 : 0);
  const len = Math.hypot(dx, dy);
  if (len > 0) {
    dx /= len;
    dy /= len;
  }
  return { x: dx, y: dy };
}

function circleIntersectsRect(cx, cy, r, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

function getSolidRects(blockers, doors = []) {
  const solids = [];
  for (const b of blockers) {
    if (b.kind !== 'hazard' && !b.disabled) {
      solids.push(b);
    }
  }
  for (const d of doors) {
    if (!d.open) {
      solids.push(d);
    }
  }
  return solids;
}

/**
 * Updates player position using delta-time, normalized diagonal velocity,
 * and axis-separated circle-vs-AABB collision against walls, blockers, and closed doors.
 */
export function updatePlayerMovement(player, inputState, dt, { roomBounds, blockers = [], doors = [] }) {
  const dir = getNormalizedMoveVector(inputState);
  player.vx = dir.x * player.speed;
  player.vy = dir.y * player.speed;
  player.isMoving = dir.x !== 0 || dir.y !== 0;

  if (player.isMoving) {
    player.facingAngle = Math.atan2(dir.y, dir.x);
    if (Math.abs(dir.x) >= Math.abs(dir.y)) {
      player.facingDir = dir.x > 0 ? 'right' : 'left';
    } else {
      player.facingDir = dir.y > 0 ? 'down' : 'up';
    }
    player.walkPhase += dt * 11;
  }

  const solids = getSolidRects(blockers, doors);
  const r = player.radius;

  // Move X then resolve X collisions
  let nextX = player.x + player.vx * dt;
  nextX = Math.max(roomBounds.x + r, Math.min(roomBounds.x + roomBounds.width - r, nextX));
  for (const rect of solids) {
    if (circleIntersectsRect(nextX, player.y, r, rect)) {
      if (player.vx > 0) {
        nextX = rect.x - r - 0.01;
      } else if (player.vx < 0) {
        nextX = rect.x + rect.width + r + 0.01;
      }
    }
  }
  player.x = nextX;

  // Move Y then resolve Y collisions
  let nextY = player.y + player.vy * dt;
  nextY = Math.max(roomBounds.y + r, Math.min(roomBounds.y + roomBounds.height - r, nextY));
  for (const rect of solids) {
    if (circleIntersectsRect(player.x, nextY, r, rect)) {
      if (player.vy > 0) {
        nextY = rect.y - r - 0.01;
      } else if (player.vy < 0) {
        nextY = rect.y + rect.height + r + 0.01;
      }
    }
  }
  player.y = nextY;
}
