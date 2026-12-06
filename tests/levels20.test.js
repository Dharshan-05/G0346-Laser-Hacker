import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL_DEFINITIONS, loadLevelInstance } from '../src/levels.js';
import { TOTAL_LEVELS } from '../src/levelManager.js';
import { traceLaserPath } from '../src/laser.js';
import { evaluateAlarmState } from '../src/alarm.js';
import { calculateScore, getDefaultProgress, recordLevelCompletion } from '../src/state.js';

// Deterministic mirror/splitter solution angles (deg) and terminal actions for all 20 levels
const LEVEL_SOLUTIONS = {
  1: { mirrors: { m1: 165 } },
  2: { mirrors: { m1: 45 } },
  3: { mirrors: { m1: 135, m2: 135 } },
  4: { terminals: ['term-1'], mirrors: { m1: 165 } },
  5: { mirrors: { m1: 45, m2: 45 } },
  6: { mirrors: { m1: 45, m2: 135 } },
  7: { terminals: ['term-1'], mirrors: { m1: 135 } },
  8: { mirrors: { m1: 45, m2: 135 } },
  9: { mirrors: { m1: 135, m2: 45 } },
  10: { terminals: ['term-1', 'term-2'], mirrors: { m1: 45 } },
  11: { mirrors: { m1: 45, m2: 45, m3: 135 } },
  12: { mirrors: { m1: 45, m2: 45 } },
  13: { splitters: { 'sp-1': 45 } },
  14: { splitters: { 'sp-1': 45 }, mirrors: { m1: 45, m2: 135 } },
  15: { terminals: ['term-1'], mirrors: { m1: 45, m2: 45 } },
  16: { mirrors: { m1: 45, m2: 135 } },
  17: { mirrors: { m1: 45, m2: 45, m3: 135 } },
  18: { mirrors: { m1: 45, m2: 45 } },
  19: { terminals: ['term-1'], splitters: { 'sp-1': 45 }, mirrors: { m1: 45 } },
  20: { terminals: ['term-1'], splitters: { 'sp-1': 45 }, mirrors: { m1: 45 } }
};

test('Campaign defines exactly 20 unique playable levels', () => {
  assert.equal(TOTAL_LEVELS, 20);
  assert.equal(LEVEL_DEFINITIONS.length, 20);
  const ids = new Set(LEVEL_DEFINITIONS.map((l) => l.id));
  assert.equal(ids.size, 20);
});

for (let levelId = 1; levelId <= 20; levelId++) {
  test(`Level ${String(levelId).padStart(2, '0')} loads cleanly and has a verified deterministic solution`, () => {
    const lvl = loadLevelInstance(levelId);
    const sol = LEVEL_SOLUTIONS[levelId];
    assert.ok(sol, `Missing solution entry for Level ${levelId}`);
    assert.ok(lvl.playerSpawn);
    assert.ok(lvl.exit);
    assert.ok(lvl.receivers.length >= 1);

    // Apply terminal hacks
    for (const termId of sol.terminals || []) {
      const term = lvl.terminals.find((t) => t.id === termId);
      assert.ok(term, `Missing terminal ${termId}`);
      term.activated = true;
      for (const doorId of term.opensDoors || []) {
        const door = lvl.doors.find((d) => d.id === doorId);
        if (door) door.open = true;
      }
      for (const camId of term.disablesCameras || []) {
        const cam = lvl.cameras.find((c) => c.id === camId);
        if (cam) cam.active = false;
      }
    }

    // Apply mirror angles
    for (const [mId, angle] of Object.entries(sol.mirrors || {})) {
      const m = lvl.mirrors.find((x) => x.id === mId);
      assert.ok(m, `Missing mirror ${mId} in Level ${levelId}`);
      m.angleDeg = angle;
    }

    // Apply splitter angles
    for (const [sId, angle] of Object.entries(sol.splitters || {})) {
      const s = lvl.splitters.find((x) => x.id === sId);
      assert.ok(s, `Missing splitter ${sId} in Level ${levelId}`);
      s.angleDeg = angle;
    }

    const laserRes = traceLaserPath(lvl);
    const alarmState = evaluateAlarmState({
      laserResult: laserRes,
      receivers: lvl.receivers,
      timeRemaining: lvl.timeLimit ?? 0,
      timeLimit: lvl.timeLimit
    });

    assert.equal(alarmState.alarmTriggered, false, `Level ${levelId} triggered alarm: ${alarmState.failureReason}`);
    assert.equal(alarmState.receiverActivated, true, `Level ${levelId} receivers not all activated`);
  });
}

test('Sequential progression unlocks Level 1 through Level 20 and marks campaign complete', () => {
  const progress = getDefaultProgress();
  assert.deepEqual(progress.unlockedLevels, [1]);

  for (let id = 1; id <= 20; id++) {
    const { totalScore, stars } = calculateScore({ levelId: id, elapsedSec: 20, moves: 4, optimalMoves: 4 });
    recordLevelCompletion(progress, id, totalScore, stars, 20);
    if (id < 20) {
      assert.ok(progress.unlockedLevels.includes(id + 1), `Level ${id + 1} should unlock after Level ${id}`);
    }
  }

  assert.equal(progress.completedLevels.length, 20);
  assert.equal(progress.campaignCompleted, true);
});
