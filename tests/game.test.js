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

test('Level 1 (First Contact) is deterministically solvable in 3 rotations', () => {
  const lvl = loadLevelInstance(1);
  const initial = traceLaserPath(lvl);
  assert.equal(initial.receiverHitId, null);

  rotateMirror(lvl.mirrors[0], 45);
  const solved = traceLaserPath(lvl);
  assert.equal(solved.receiverHitId, 'rec-1');
  assert.equal(solved.hazardHitId, null);
});

test('Level 5 (Moving Barriers) blockers move deterministically and puzzle is solvable', () => {
  const lvl = loadLevelInstance(5);
  rotateMirror(lvl.mirrors[0], 45);
  rotateMirror(lvl.mirrors[1], 45);

  const openRes = traceLaserPath(lvl);
  assert.equal(openRes.receiverHitId, 'rec-5');

  updateBlockers(lvl.blockers, 2.0);
  const blockedRes = traceLaserPath(lvl);
  assert.equal(blockedRes.receiverHitId, null);
});

test('Alarm evaluation detects receiver, hazard, camera, and timeout', () => {
  const receivers = [{ id: 'rec-1' }];
  assert.equal(
    evaluateAlarmState({ laserResult: { receiverHitIds: ['rec-1'], hazardHitId: null }, receivers, timeRemaining: 10, timeLimit: 60 }).receiverActivated,
    true
  );

  const cam = evaluateAlarmState({ laserResult: { receiverHitIds: [] }, receivers, cameraDetected: true });
  assert.equal(cam.alarmTriggered, true);
  assert.match(cam.failureReason, /camera/i);

  const haz = evaluateAlarmState({ laserResult: { receiverHitIds: [], hazardHitId: 'haz-1' }, receivers, timeRemaining: 10, timeLimit: 60 });
  assert.equal(haz.alarmTriggered, true);
  assert.match(haz.failureReason, /tripwire/i);

  const timeout = evaluateAlarmState({ laserResult: { receiverHitIds: [] }, receivers, timeRemaining: 0, timeLimit: 60 });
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

  recordLevelCompletion(progress, 1, totalScore, stars, 12);
  saveProgress(progress, mockStorage);

  const reloaded = loadProgress(mockStorage);
  assert.ok(reloaded.completedLevels.includes(1));
  assert.ok(reloaded.unlockedLevels.includes(2));
  assert.equal(reloaded.bestScores[1], totalScore);
});
