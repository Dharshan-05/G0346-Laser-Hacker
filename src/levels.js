import { createMirror } from './mirror.js';
import { createBlocker } from './blocker.js';

export const ROOM_BOUNDS = {
  x: 42,
  y: 38,
  width: 876,
  height: 504
};

export const LEVEL_DEFINITIONS = [
  {
    id: 1,
    code: '01',
    title: 'TRAINING PROTOCOL',
    difficulty: 'Introductory',
    description: 'Learn laser reflection and disarm the primary alarm receiver.',
    objective: 'Redirect the security laser to disable the alarm.',
    hint: 'Click the mirror to select it, then Right-Click (or press R) until the red beam hits the green receiver.',
    timeLimit: null, // No time pressure in Level 1
    optimalMoves: 3,
    hackerPos: { x: 135, y: 448 },
    emitter: {
      x: 54,
      y: 260,
      angleDeg: 0,
      active: true
    },
    receiver: {
      id: 'rec-1',
      x: 790,
      y: 120,
      radius: 26
    },
    mirrors: [
      {
        id: 'm1',
        x: 560,
        y: 260,
        length: 84,
        angleDeg: 120, // Rotate +15 deg x3 -> 165 deg hits receiver cleanly
        movable: false,
        rotatable: true
      }
    ],
    blockers: [
      { id: 'obs-1', x: 265, y: 120, width: 58, height: 74, kind: 'wall' },
      { id: 'obs-2', x: 265, y: 325, width: 58, height: 74, kind: 'wall' },
      { id: 'obs-3', x: 750, y: 315, width: 58, height: 74, kind: 'wall' },
      { id: 'haz-1', x: 470, y: 504, width: 175, height: 24, kind: 'hazard' }
    ]
  },
  {
    id: 2,
    code: '02',
    title: 'MOVING SECURITY',
    difficulty: 'Medium',
    description: 'Route the beam through two mirrors while avoiding moving security blockers.',
    objective: 'Align both mirrors to bypass moving blockers and disarm the receiver.',
    hint: 'Rotate Mirror #1 to 45° (downward) and Mirror #2 to 45° (rightward). Watch the moving security blocker!',
    timeLimit: 75,
    optimalMoves: 6,
    hackerPos: { x: 118, y: 448 },
    emitter: {
      x: 54,
      y: 140,
      angleDeg: 0,
      active: true
    },
    receiver: {
      id: 'rec-2',
      x: 825,
      y: 420,
      radius: 25
    },
    mirrors: [
      {
        id: 'm2-1',
        x: 340,
        y: 140,
        length: 78,
        angleDeg: 0, // Rotate to 45 deg
        movable: false,
        rotatable: true
      },
      {
        id: 'm2-2',
        x: 340,
        y: 420,
        length: 78,
        angleDeg: 0, // Rotate to 45 deg (also movable!)
        movable: true,
        rotatable: true,
        bounds: { minX: 220, maxX: 480, minY: 320, maxY: 475 }
      }
    ],
    blockers: [
      { id: 'w2-1', x: 510, y: 78, width: 48, height: 225, kind: 'wall' },
      {
        id: 'mov-1',
        x: 610,
        y: 270,
        width: 46,
        height: 70,
        kind: 'moving',
        speed: 75,
        path: [
          { x: 610, y: 270 },
          { x: 610, y: 440 }
        ]
      },
      {
        id: 'mov-2',
        x: 680,
        y: 155,
        width: 72,
        height: 40,
        kind: 'moving',
        speed: 95,
        path: [
          { x: 660, y: 155 },
          { x: 810, y: 155 }
        ]
      },
      { id: 'haz-2', x: 155, y: 504, width: 130, height: 24, kind: 'hazard' }
    ]
  }
];

export function loadLevelInstance(levelId) {
  const def = LEVEL_DEFINITIONS.find((l) => l.id === levelId) || LEVEL_DEFINITIONS[0];
  return {
    id: def.id,
    code: def.code,
    title: def.title,
    difficulty: def.difficulty,
    description: def.description,
    objective: def.objective,
    hint: def.hint,
    timeLimit: def.timeLimit,
    optimalMoves: def.optimalMoves,
    hackerPos: { ...def.hackerPos },
    emitter: { ...def.emitter },
    receiver: { ...def.receiver, activated: false },
    mirrors: def.mirrors.map((m) => createMirror(m)),
    blockers: def.blockers.map((b) => createBlocker(b)),
    roomBounds: { ...ROOM_BOUNDS }
  };
}
