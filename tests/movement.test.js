import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer } from '../src/player.js';
import {
  clearMovementKeys,
  createMovementInputState,
  getNormalizedMoveVector,
  setKeyState,
  updatePlayerMovement
} from '../src/movement.js';
import { ROOM_BOUNDS } from '../src/levels.js';

test('WASD and Arrow keys work simultaneously and normalize diagonal movement', () => {
  const input = createMovementInputState();
  setKeyState(input, 'w', true);
  setKeyState(input, 'd', true);
  const diagA = getNormalizedMoveVector(input);
  assert.ok(Math.abs(Math.hypot(diagA.x, diagA.y) - 1) < 1e-6);
  assert.ok(diagA.x > 0 && diagA.y < 0);

  clearMovementKeys(input);
  assert.deepEqual(getNormalizedMoveVector(input), { x: 0, y: 0 });

  setKeyState(input, 'ArrowUp', true);
  setKeyState(input, 'ArrowRight', true);
  const diagB = getNormalizedMoveVector(input);
  assert.ok(Math.abs(diagB.x - diagA.x) < 1e-6);
  assert.ok(Math.abs(diagB.y - diagA.y) < 1e-6);
});

test('Player collides with walls and obstacles and stops on key release', () => {
  const player = createPlayer({ x: 100, y: 100 });
  const input = createMovementInputState();
  const wall = { x: 130, y: 70, width: 40, height: 80, kind: 'wall' };

  setKeyState(input, 'd', true);
  for (let i = 0; i < 30; i++) {
    updatePlayerMovement(player, input, 0.05, { roomBounds: ROOM_BOUNDS, blockers: [wall] });
  }
  assert.ok(player.x <= wall.x - player.radius + 0.01);

  setKeyState(input, 'd', false);
  const stoppedX = player.x;
  updatePlayerMovement(player, input, 0.1, { roomBounds: ROOM_BOUNDS, blockers: [wall] });
  assert.equal(player.x, stoppedX);
  assert.equal(player.isMoving, false);
});

test('Player cannot move outside room bounds', () => {
  const player = createPlayer({ x: 60, y: 60 });
  const input = createMovementInputState();
  setKeyState(input, 'a', true);
  setKeyState(input, 'w', true);

  for (let i = 0; i < 30; i++) {
    updatePlayerMovement(player, input, 0.05, { roomBounds: ROOM_BOUNDS, blockers: [] });
  }
  assert.ok(player.x >= ROOM_BOUNDS.x + player.radius - 0.01);
  assert.ok(player.y >= ROOM_BOUNDS.y + player.radius - 0.01);
});
