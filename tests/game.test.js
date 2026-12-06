import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLevelInstance } from '../src/levels.js';
import { traceLaserPath } from '../src/laser.js';
import { rotateMirror } from '../src/mirror.js';
import { updateBlockers } from '../src/blocker.js';
import { evaluateAlarmState } from '../src/alarm.js';
import {
  calculateScore,
  getDefaultProgress,
  loadProgress,
  recordLevelCompletion,
  saveProgress,
  SAVE_STORAGE_KEY
} from '../src/state.js';

test('Level 1 (Training Protocol) is deterministically solvable in 3 rotations', () => {
  const lvl = loadLevelInstance(1);
  const initial = traceLaserPath(lvl);
  assert.equal(initial.receiverHitId, null);

  // Rotate mirror m1 from 120 -> 165 deg (+15 x 3)
  rotateMirror(lvl.mirrors[0], 45);
  const solved = traceLaserPath(lvl);
  assert.equal(solved.receiverHitId, 'rec-1');
  assert.equal(solved.hazardHitId, null);
});

test('Level 2 (Moving Security) blockers move deterministically and puzzle is solvable', () => {
  const lvl = loadLevelInstance(2);
  rotateMirror(lvl.mirrors[0], 45); // 45 deg -> straight down
  rotateMirror(lvl.mirrors[1], 45); // 45 deg -> straight right

  // Initially mov-1 is at y=270..340, so y=420 corridor is open
  const openRes = traceLaserPath(lvl);
  assert.equal(openRes.receiverHitId, 'rec-2');

  // Advance time by 2.0 seconds -> mov-1 moves down (75 px/s * 2 = 150px -> y=420..490), blocking beam
  updateBlockers(lvl.blockers, 2.0);
  const blockedRes = traceLaserPath(lvl);
  assert.equal(blockedRes.receiverHitId, null);
});

test('Alarm evaluation detects receiver, hazard, and timeout', () => {
  const receiver = { id: 'rec-1' };
  assert.equal(
    evaluateAlarmState({ laserResult: { receiverHitId: 'rec-1', hazardHitId: null }, receiver, timeRemaining: 10, timeLimit: 60 }).receiverActivated,
    true
  );
  const haz = evaluateAlarmState({ laserResult: { receiverHitId: null, hazardHitId: 'haz-1' }, receiver, timeRemaining: 10, timeLimit: 60 });
  assert.equal(haz.alarmTriggered, true);
  assert.match(haz.failureReason, /tripwire/i);

  const timeout = evaluateAlarmState({ laserResult: { receiverHitId: null, hazardHitId: null }, receiver, timeRemaining: 0, timeLimit: 60 });
  assert.equal(timeout.alarmTriggered, true);
  assert.match(timeout.failureReason, /timer/i);
});

test('Progress persistence handles corrupted data and unlocks Level 2 after Level 1 completion', () => {
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, v)
  };

  mem.set(SAVE_STORAGE_KEY, '{corrupt json');
  const recovered = loadProgress(mockStorage);
  assert.deepEqual(recovered.unlockedLevels, [1]);

  const progress = getDefaultProgress();
  const { totalScore, stars } = calculateScore({ levelId: 1, elapsedSec: 12, moves: 3, optimalMoves: 3 });
  assert.ok(totalScore >= 500);
  assert.equal(stars, 3);

  recordLevelCompletion(progress, 1, totalScore, stars);
  saveProgress(progress, mockStorage);

  const reloaded = loadProgress(mockStorage);
  assert.ok(reloaded.completedLevels.includes(1));
  assert.ok(reloaded.unlockedLevels.includes(2));
  assert.equal(reloaded.bestScores[1], totalScore);
});
