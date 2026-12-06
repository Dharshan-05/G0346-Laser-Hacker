/**
 * Helper utilities for receivers, interactive terminals/switches, and exit doors.
 */

export function areAllReceiversActivated(receivers, activatedIds) {
  if (!receivers || receivers.length === 0) return true;
  return receivers.every((r) => activatedIds.includes(r.id));
}

export function findNearbyInteractable(player, level, maxDist = 48) {
  if (!player || !level) return null;

  // 1. Terminals / switches
  for (const term of level.terminals || []) {
    const dist = Math.hypot(player.x - term.x, player.y - term.y);
    if (dist <= maxDist) {
      return { type: 'terminal', target: term, label: term.activated ? 'TERMINAL HACKED' : '[F] HACK TERMINAL' };
    }
  }

  // 2. Exit door
  if (level.exit) {
    const cx = level.exit.x + level.exit.width / 2;
    const cy = level.exit.y + level.exit.height / 2;
    const dist = Math.hypot(player.x - cx, player.y - cy);
    if (dist <= maxDist + 14) {
      return {
        type: 'exit',
        target: level.exit,
        label: level.exit.unlocked ? '[F] ENTER EXIT' : 'EXIT LOCKED'
      };
    }
  }

  return null;
}

export function isPlayerInsideExit(player, exit) {
  if (!player || !exit || !exit.unlocked) return false;
  return (
    player.x >= exit.x - 4 &&
    player.x <= exit.x + exit.width + 4 &&
    player.y >= exit.y - 4 &&
    player.y <= exit.y + exit.height + 4
  );
}
