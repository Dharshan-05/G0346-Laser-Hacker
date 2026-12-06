import { createMirror } from './mirror.js';
import { createBlocker } from './blocker.js';
import { createCamera } from './camera.js';

export const ROOM_BOUNDS = {
  x: 42,
  y: 38,
  width: 876,
  height: 504
};

export const LEVEL_DEFINITIONS = [
  // ================= STAGE 1: TRAINING (01–04) =================
  {
    id: 1,
    code: '01',
    stage: 'STAGE 1 // TRAINING',
    title: 'FIRST CONTACT',
    difficulty: 'Introductory',
    description: 'Use WASD or Arrow Keys to move, and rotate the mirror to disarm the alarm.',
    objective: 'Redirect the laser to the green receiver, then reach the EXIT.',
    hint: 'Click the mirror, press E (or +15°) 3 times to hit the green receiver, then walk to the EXIT.',
    timeLimit: null,
    optimalMoves: 3,
    playerSpawn: { x: 115, y: 455 },
    exit: { x: 830, y: 430, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 260, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-1', x: 790, y: 120, radius: 26 }],
    mirrors: [{ id: 'm1', x: 560, y: 260, length: 84, angleDeg: 120, movable: false, rotatable: true }],
    splitters: [],
    blockers: [
      { id: 'obs-1', x: 265, y: 120, width: 58, height: 74, kind: 'wall' },
      { id: 'obs-2', x: 265, y: 325, width: 58, height: 74, kind: 'wall' },
      { id: 'haz-1', x: 470, y: 504, width: 175, height: 24, kind: 'hazard' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 2,
    code: '02',
    stage: 'STAGE 1 // TRAINING',
    title: 'REFLECTION BASICS',
    difficulty: 'Introductory',
    description: 'Master 45-degree orthogonal beam redirection.',
    objective: 'Rotate the mirror to 45° to hit the lower receiver, then enter the EXIT.',
    hint: 'Select Mirror #1 and press E three times (0° → 45°) to bounce the beam straight down.',
    timeLimit: null,
    optimalMoves: 3,
    playerSpawn: { x: 110, y: 450 },
    exit: { x: 825, y: 95, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 140, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-2', x: 540, y: 445, radius: 25 }],
    mirrors: [{ id: 'm1', x: 540, y: 140, length: 82, angleDeg: 0, movable: false, rotatable: true }],
    splitters: [],
    blockers: [
      { id: 'obs-1', x: 300, y: 230, width: 70, height: 150, kind: 'wall' },
      { id: 'obs-2', x: 680, y: 220, width: 65, height: 160, kind: 'wall' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 3,
    code: '03',
    stage: 'STAGE 1 // TRAINING',
    title: 'SECURITY GRID',
    difficulty: 'Easy',
    description: 'Navigate around reinforced facility walls using two mirrors.',
    objective: 'Route the beam up and right into the receiver, then reach the EXIT.',
    hint: 'Rotate M1 to 135° (upward) and M2 to 135° (rightward).',
    timeLimit: null,
    optimalMoves: 6,
    playerSpawn: { x: 110, y: 120 },
    exit: { x: 830, y: 440, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 440, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-3', x: 785, y: 120, radius: 25 }],
    mirrors: [
      { id: 'm1', x: 280, y: 440, length: 80, angleDeg: 90, movable: false, rotatable: true },
      { id: 'm2', x: 280, y: 120, length: 80, angleDeg: 90, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'obs-1', x: 420, y: 210, width: 64, height: 220, kind: 'wall' },
      { id: 'obs-2', x: 580, y: 170, width: 64, height: 180, kind: 'wall' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 4,
    code: '04',
    stage: 'STAGE 1 // TRAINING',
    title: 'FIRST BREACH',
    difficulty: 'Easy',
    description: 'Use WASD/Arrows to hack a security terminal and open the blast door.',
    objective: 'Walk to the Terminal and press F to open the door, then align the mirror and exit.',
    hint: 'Move to the cyan Terminal at top-left, press F to open the blast door, then rotate M1 to 165°.',
    timeLimit: null,
    optimalMoves: 4,
    playerSpawn: { x: 115, y: 455 },
    exit: { x: 830, y: 440, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 260, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-4', x: 800, y: 120, radius: 25 }],
    mirrors: [{ id: 'm1', x: 570, y: 260, length: 82, angleDeg: 120, movable: false, rotatable: true }],
    splitters: [],
    blockers: [
      { id: 'obs-1', x: 420, y: 40, width: 42, height: 180, kind: 'wall' },
      { id: 'obs-2', x: 420, y: 310, width: 42, height: 230, kind: 'wall' }
    ],
    cameras: [],
    terminals: [{ id: 'term-1', x: 230, y: 120, activated: false, opensDoors: ['door-1'] }],
    doors: [{ id: 'door-1', x: 420, y: 220, width: 42, height: 90, open: false }]
  },

  // ================= STAGE 2: INFILTRATION (05–08) =================
  {
    id: 5,
    code: '05',
    stage: 'STAGE 2 // INFILTRATION',
    title: 'MOVING BARRIERS',
    difficulty: 'Medium',
    description: 'Time your laser path past a patrolling security barrier.',
    objective: 'Align both mirrors (45° each) so the beam passes when the barrier rises, then exit.',
    hint: 'Set M1 to 45° and M2 to 45°. Wait for the moving barrier to clear y=420.',
    timeLimit: 85,
    optimalMoves: 6,
    playerSpawn: { x: 115, y: 445 },
    exit: { x: 115, y: 240, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 140, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-5', x: 825, y: 420, radius: 25 }],
    mirrors: [
      { id: 'm1', x: 340, y: 140, length: 78, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 340, y: 420, length: 78, angleDeg: 0, movable: true, rotatable: true, bounds: { minX: 220, maxX: 480, minY: 320, maxY: 475 } }
    ],
    splitters: [],
    blockers: [
      { id: 'w-1', x: 510, y: 78, width: 48, height: 225, kind: 'wall' },
      { id: 'mov-1', x: 610, y: 270, width: 46, height: 70, kind: 'moving', speed: 75, path: [{ x: 610, y: 270 }, { x: 610, y: 440 }] },
      { id: 'haz-1', x: 170, y: 504, width: 130, height: 24, kind: 'hazard' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 6,
    code: '06',
    stage: 'STAGE 2 // INFILTRATION',
    title: 'DOUBLE REFLECTION',
    difficulty: 'Medium',
    description: 'Wrap the laser around a central armored bunker.',
    objective: 'Bounce the beam right, down, and left into the receiver, then reach the EXIT.',
    hint: 'Rotate M1 to 45° and M2 to 135°.',
    timeLimit: 85,
    optimalMoves: 6,
    playerSpawn: { x: 110, y: 290 },
    exit: { x: 110, y: 445, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 110, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-6', x: 260, y: 460, radius: 25 }],
    mirrors: [
      { id: 'm1', x: 720, y: 110, length: 80, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 720, y: 460, length: 80, angleDeg: 90, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'bunker', x: 260, y: 200, width: 320, height: 170, kind: 'wall' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 7,
    code: '07',
    stage: 'STAGE 2 // INFILTRATION',
    title: 'CAMERA BLIND SPOT',
    difficulty: 'Medium',
    description: 'Avoid the sweeping security camera cone and disable it from the terminal.',
    objective: 'Sneak past the camera to the Terminal (press F), redirect the laser, and exit.',
    hint: 'Use the central wall as cover from the camera, hack the Terminal, then set M1 to 135°.',
    timeLimit: 90,
    optimalMoves: 3,
    playerSpawn: { x: 110, y: 455 },
    exit: { x: 830, y: 100, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 340, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-7', x: 460, y: 100, radius: 25 }],
    mirrors: [{ id: 'm1', x: 460, y: 340, length: 80, angleDeg: 90, movable: false, rotatable: true }],
    splitters: [],
    blockers: [
      { id: 'obs-cam', x: 560, y: 190, width: 60, height: 170, kind: 'wall' }
    ],
    cameras: [
      { id: 'cam-1', x: 690, y: 65, baseAngleDeg: 115, sweepDeg: 35, sweepSpeed: 1.3, fovDeg: 44, range: 240 }
    ],
    terminals: [{ id: 'term-1', x: 740, y: 440, activated: false, disablesCameras: ['cam-1'] }],
    doors: []
  },
  {
    id: 8,
    code: '08',
    stage: 'STAGE 2 // INFILTRATION',
    title: 'TIMED ACCESS',
    difficulty: 'Medium',
    description: 'Tighter lockdown timer with a moving gate and dual-mirror routing.',
    objective: 'Disarm the receiver and reach the EXIT before the 65-second lockdown!',
    hint: 'Set M1 to 45° and M2 to 135°, then sprint to the top-right EXIT.',
    timeLimit: 65,
    optimalMoves: 6,
    playerSpawn: { x: 110, y: 450 },
    exit: { x: 830, y: 90, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 120, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-8', x: 230, y: 440, radius: 25 }],
    mirrors: [
      { id: 'm1', x: 640, y: 120, length: 78, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 640, y: 440, length: 78, angleDeg: 90, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'w-1', x: 350, y: 210, width: 170, height: 140, kind: 'wall' },
      { id: 'mov-1', x: 430, y: 380, width: 42, height: 65, kind: 'moving', speed: 85, path: [{ x: 430, y: 350 }, { x: 430, y: 475 }] }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },

  // ================= STAGE 3: ADVANCED HACKING (09–12) =================
  {
    id: 9,
    code: '09',
    stage: 'STAGE 3 // ADVANCED HACKING',
    title: 'MULTIPLE EMITTERS',
    difficulty: 'Hard',
    description: 'Two independent security emitters must be routed to two receivers.',
    objective: 'Activate both green receivers simultaneously, then reach the EXIT.',
    hint: 'Rotate M1 to 135° (up) for the top receiver, and M2 to 45° (down) for the bottom receiver.',
    timeLimit: 85,
    optimalMoves: 6,
    playerSpawn: { x: 110, y: 290 },
    exit: { x: 830, y: 260, width: 60, height: 60, unlocked: false },
    emitters: [
      { x: 54, y: 160, angleDeg: 0, active: true },
      { x: 54, y: 420, angleDeg: 0, active: true }
    ],
    receivers: [
      { id: 'rec-9a', x: 520, y: 75, radius: 24 },
      { id: 'rec-9b', x: 520, y: 500, radius: 24 }
    ],
    mirrors: [
      { id: 'm1', x: 520, y: 160, length: 76, angleDeg: 90, movable: false, rotatable: true },
      { id: 'm2', x: 520, y: 420, length: 76, angleDeg: 0, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'w-mid', x: 320, y: 250, width: 100, height: 80, kind: 'wall' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 10,
    code: '10',
    stage: 'STAGE 3 // ADVANCED HACKING',
    title: 'LOCKDOWN',
    difficulty: 'Hard',
    description: 'Two blast doors seal the facility. Hack both terminals to clear the path.',
    objective: 'Hack both Terminals (F), route the beam to the receiver, and exit.',
    hint: 'Terminal 1 opens the left door; Terminal 2 opens the right door. Set M1 to 45°.',
    timeLimit: 90,
    optimalMoves: 3,
    playerSpawn: { x: 110, y: 455 },
    exit: { x: 830, y: 440, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 235, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-10', x: 640, y: 440, radius: 25 }],
    mirrors: [{ id: 'm1', x: 640, y: 235, length: 78, angleDeg: 0, movable: false, rotatable: true }],
    splitters: [],
    blockers: [
      { id: 'w-1', x: 340, y: 40, width: 40, height: 150, kind: 'wall' },
      { id: 'w-2', x: 340, y: 280, width: 40, height: 260, kind: 'wall' },
      { id: 'w-3a', x: 540, y: 295, width: 60, height: 40, kind: 'wall' },
      { id: 'w-3b', x: 685, y: 295, width: 75, height: 40, kind: 'wall' }
    ],
    cameras: [],
    terminals: [
      { id: 'term-1', x: 140, y: 340, activated: false, opensDoors: ['door-1'] },
      { id: 'term-2', x: 460, y: 455, activated: false, opensDoors: ['door-2'] }
    ],
    doors: [
      { id: 'door-1', x: 340, y: 190, width: 40, height: 90, open: false },
      { id: 'door-2', x: 600, y: 295, width: 85, height: 40, open: false }
    ]
  },
  {
    id: 11,
    code: '11',
    stage: 'STAGE 3 // ADVANCED HACKING',
    title: 'MIRROR MAZE',
    difficulty: 'Hard',
    description: 'Thread the laser through a 3-mirror zig-zag corridor.',
    objective: 'Chain three mirror reflections to hit the receiver, then exit.',
    hint: 'Set M1=45° (down), M2=45° (right), M3=135° (up).',
    timeLimit: 85,
    optimalMoves: 9,
    playerSpawn: { x: 110, y: 455 },
    exit: { x: 830, y: 440, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 110, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-11', x: 740, y: 110, radius: 24 }],
    mirrors: [
      { id: 'm1', x: 260, y: 110, length: 76, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 260, y: 420, length: 76, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm3', x: 740, y: 420, length: 76, angleDeg: 90, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'w-1', x: 420, y: 40, width: 60, height: 290, kind: 'wall' },
      { id: 'w-2', x: 560, y: 180, width: 60, height: 180, kind: 'wall' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 12,
    code: '12',
    stage: 'STAGE 3 // ADVANCED HACKING',
    title: 'PATROL PROTOCOL',
    difficulty: 'Hard',
    description: 'Two moving security patrols and a sweeping camera guard the vault.',
    objective: 'Evade detection, align both mirrors, and reach the EXIT.',
    hint: 'Wait for Patrol #1 & #2 to clear the lower corridor. Set M1=45° and M2=45°.',
    timeLimit: 80,
    optimalMoves: 6,
    playerSpawn: { x: 110, y: 455 },
    exit: { x: 830, y: 100, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 140, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-12', x: 825, y: 420, radius: 25 }],
    mirrors: [
      { id: 'm1', x: 300, y: 140, length: 76, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 300, y: 420, length: 76, angleDeg: 0, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'w-1', x: 430, y: 190, width: 50, height: 170, kind: 'wall' },
      { id: 'mov-1', x: 540, y: 260, width: 44, height: 68, kind: 'moving', speed: 80, path: [{ x: 540, y: 260 }, { x: 540, y: 445 }] },
      { id: 'mov-2', x: 680, y: 445, width: 44, height: 68, kind: 'moving', speed: 80, path: [{ x: 680, y: 445 }, { x: 680, y: 260 }] }
    ],
    cameras: [
      { id: 'cam-1', x: 750, y: 65, baseAngleDeg: 135, sweepDeg: 30, sweepSpeed: 1.4, fovDeg: 40, range: 210 }
    ],
    terminals: [],
    doors: []
  },

  // ================= STAGE 4: HIGH SECURITY (13–16) =================
  {
    id: 13,
    code: '13',
    stage: 'STAGE 4 // HIGH SECURITY',
    title: 'SPLIT PATH',
    difficulty: 'Hard',
    description: 'Use the cyan Laser Splitter to power two receivers from a single emitter.',
    objective: 'Rotate the Splitter to 45° to hit both receivers, then reach the EXIT.',
    hint: 'A Splitter lets the beam pass straight through AND reflects 90°! Rotate the Splitter to 45°.',
    timeLimit: 80,
    optimalMoves: 3,
    playerSpawn: { x: 110, y: 455 },
    exit: { x: 830, y: 110, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 290, angleDeg: 0, active: true }],
    receivers: [
      { id: 'rec-13a', x: 820, y: 290, radius: 24 },
      { id: 'rec-13b', x: 480, y: 485, radius: 24 }
    ],
    mirrors: [],
    splitters: [
      { id: 'sp-1', x: 480, y: 290, length: 80, angleDeg: 0, movable: false, rotatable: true, kind: 'splitter' }
    ],
    blockers: [
      { id: 'w-1', x: 250, y: 130, width: 65, height: 110, kind: 'wall' },
      { id: 'w-2', x: 620, y: 360, width: 65, height: 120, kind: 'wall' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 14,
    code: '14',
    stage: 'STAGE 4 // HIGH SECURITY',
    title: 'DUAL RECEIVER',
    difficulty: 'Hard',
    description: 'Combine a Laser Splitter with two mirrors to reach distant receivers.',
    objective: 'Activate both receivers using the Splitter and Mirrors, then exit.',
    hint: 'Set Splitter SP-1 to 45°, Mirror M1 to 45° (right), and Mirror M2 to 135° (up).',
    timeLimit: 85,
    optimalMoves: 9,
    playerSpawn: { x: 110, y: 455 },
    exit: { x: 830, y: 260, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 290, angleDeg: 0, active: true }],
    receivers: [
      { id: 'rec-14a', x: 640, y: 110, radius: 24 },
      { id: 'rec-14b', x: 800, y: 470, radius: 24 }
    ],
    mirrors: [
      { id: 'm1', x: 380, y: 470, length: 76, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 640, y: 290, length: 76, angleDeg: 90, movable: false, rotatable: true }
    ],
    splitters: [
      { id: 'sp-1', x: 380, y: 290, length: 78, angleDeg: 0, movable: false, rotatable: true, kind: 'splitter' }
    ],
    blockers: [
      { id: 'w-1', x: 490, y: 140, width: 55, height: 100, kind: 'wall' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 15,
    code: '15',
    stage: 'STAGE 4 // HIGH SECURITY',
    title: 'SECURITY NETWORK',
    difficulty: 'Very Hard',
    description: 'Dual cameras, moving blockers, and terminal overrides protect this sector.',
    objective: 'Hack the Terminal to disable both cameras, align M1 & M2, and exit.',
    hint: 'Stay low behind the walls, hack the Terminal at bottom-center, then set M1=45°, M2=45°.',
    timeLimit: 85,
    optimalMoves: 6,
    playerSpawn: { x: 105, y: 455 },
    exit: { x: 830, y: 95, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 130, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-15', x: 825, y: 430, radius: 24 }],
    mirrors: [
      { id: 'm1', x: 310, y: 130, length: 76, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 310, y: 430, length: 76, angleDeg: 0, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'w-1', x: 430, y: 175, width: 55, height: 195, kind: 'wall' },
      { id: 'mov-1', x: 615, y: 270, width: 44, height: 68, kind: 'moving', speed: 85, path: [{ x: 615, y: 270 }, { x: 615, y: 445 }] }
    ],
    cameras: [
      { id: 'cam-1', x: 500, y: 65, baseAngleDeg: 85, sweepDeg: 35, sweepSpeed: 1.3, fovDeg: 40, range: 210 },
      { id: 'cam-2', x: 740, y: 65, baseAngleDeg: 110, sweepDeg: 30, sweepSpeed: 1.2, fovDeg: 38, range: 200 }
    ],
    terminals: [{ id: 'term-1', x: 485, y: 480, activated: false, disablesCameras: ['cam-1', 'cam-2'] }],
    doors: []
  },
  {
    id: 16,
    code: '16',
    stage: 'STAGE 4 // HIGH SECURITY',
    title: 'OVERLOAD',
    difficulty: 'Very Hard',
    description: 'High-speed dual-emitter routing under a strict 55-second countdown.',
    objective: 'Power both receivers before the 55s overload timer expires, then exit.',
    hint: 'Set M1=45° and M2=135°. Watch the moving barrier on the upper beam.',
    timeLimit: 55,
    optimalMoves: 6,
    playerSpawn: { x: 110, y: 290 },
    exit: { x: 830, y: 260, width: 60, height: 60, unlocked: false },
    emitters: [
      { x: 54, y: 130, angleDeg: 0, active: true },
      { x: 54, y: 450, angleDeg: 0, active: true }
    ],
    receivers: [
      { id: 'rec-16a', x: 710, y: 450, radius: 24 },
      { id: 'rec-16b', x: 520, y: 185, radius: 24 }
    ],
    mirrors: [
      { id: 'm1', x: 710, y: 130, length: 74, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 520, y: 450, length: 74, angleDeg: 90, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'mov-1', x: 440, y: 170, width: 42, height: 65, kind: 'moving', speed: 95, path: [{ x: 440, y: 170 }, { x: 440, y: 310 }] },
      { id: 'haz-1', x: 200, y: 504, width: 140, height: 24, kind: 'hazard' }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },

  // ================= STAGE 5: MASTER HACKER (17–20) =================
  {
    id: 17,
    code: '17',
    stage: 'STAGE 5 // MASTER HACKER',
    title: 'COMPLEX REFLECTION',
    difficulty: 'Expert',
    description: 'Three mirrors (two movable) and dual patrols guard the inner core.',
    objective: 'Route the laser through all three mirrors to the receiver, then exit.',
    hint: 'Set M1=45°, M2=45°, M3=135°. Drag M2 if needed to clear the central wall.',
    timeLimit: 75,
    optimalMoves: 9,
    playerSpawn: { x: 105, y: 455 },
    exit: { x: 830, y: 440, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 110, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-17', x: 790, y: 110, radius: 24 }],
    mirrors: [
      { id: 'm1', x: 240, y: 110, length: 74, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 240, y: 410, length: 74, angleDeg: 0, movable: true, rotatable: true, bounds: { minX: 180, maxX: 360, minY: 330, maxY: 470 } },
      { id: 'm3', x: 790, y: 410, length: 74, angleDeg: 90, movable: true, rotatable: true, bounds: { minX: 680, maxX: 840, minY: 330, maxY: 470 } }
    ],
    splitters: [],
    blockers: [
      { id: 'w-1', x: 430, y: 60, width: 60, height: 250, kind: 'wall' },
      { id: 'mov-1', x: 560, y: 260, width: 44, height: 68, kind: 'moving', speed: 95, path: [{ x: 560, y: 260 }, { x: 560, y: 445 }] }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 18,
    code: '18',
    stage: 'STAGE 5 // MASTER HACKER',
    title: 'ZERO VISIBILITY',
    difficulty: 'Expert',
    description: 'Facility power is cut. Navigate by your tactical spotlight and laser glow.',
    objective: 'Explore the dark sector, align M1 & M2 to disarm the receiver, and exit.',
    hint: 'Your tactical light reveals nearby walls. Set M1=45° (down) and M2=45° (right).',
    timeLimit: 90,
    optimalMoves: 6,
    visibilityRadius: 215,
    playerSpawn: { x: 110, y: 450 },
    exit: { x: 830, y: 110, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 140, angleDeg: 0, active: true }],
    receivers: [{ id: 'rec-18', x: 810, y: 430, radius: 25 }],
    mirrors: [
      { id: 'm1', x: 350, y: 140, length: 78, angleDeg: 0, movable: false, rotatable: true },
      { id: 'm2', x: 350, y: 430, length: 78, angleDeg: 0, movable: false, rotatable: true }
    ],
    splitters: [],
    blockers: [
      { id: 'w-1', x: 510, y: 100, width: 55, height: 240, kind: 'wall' },
      { id: 'mov-1', x: 650, y: 265, width: 44, height: 68, kind: 'moving', speed: 75, path: [{ x: 650, y: 265 }, { x: 650, y: 445 }] }
    ],
    cameras: [],
    terminals: [],
    doors: []
  },
  {
    id: 19,
    code: '19',
    stage: 'STAGE 5 // MASTER HACKER',
    title: 'TOTAL LOCKDOWN',
    difficulty: 'Master',
    description: 'Emitters, splitter, sweeping camera, terminal door, and moving patrols.',
    objective: 'Hack the Terminal (F), split the beam to both receivers, and reach the EXIT.',
    hint: 'Hack the Terminal to open the door and disable the camera, then set SP-1 to 45° and M1 to 45°.',
    timeLimit: 75,
    optimalMoves: 6,
    playerSpawn: { x: 110, y: 455 },
    exit: { x: 830, y: 440, width: 60, height: 60, unlocked: false },
    emitters: [{ x: 54, y: 260, angleDeg: 0, active: true }],
    receivers: [
      { id: 'rec-19a', x: 810, y: 260, radius: 24 },
      { id: 'rec-19b', x: 810, y: 430, radius: 24 }
    ],
    mirrors: [
      { id: 'm1', x: 470, y: 430, length: 74, angleDeg: 0, movable: false, rotatable: true }
    ],
    splitters: [
      { id: 'sp-1', x: 470, y: 260, length: 78, angleDeg: 0, movable: false, rotatable: true, kind: 'splitter' }
    ],
    blockers: [
      { id: 'w-1', x: 310, y: 40, width: 40, height: 150, kind: 'wall' },
      { id: 'w-2', x: 310, y: 310, width: 40, height: 230, kind: 'wall' },
      { id: 'mov-1', x: 640, y: 170, width: 42, height: 66, kind: 'moving', speed: 85, path: [{ x: 640, y: 140 }, { x: 640, y: 290 }] }
    ],
    cameras: [
      { id: 'cam-1', x: 690, y: 65, baseAngleDeg: 105, sweepDeg: 30, sweepSpeed: 1.4, fovDeg: 40, range: 210 }
    ],
    terminals: [
      { id: 'term-1', x: 190, y: 120, activated: false, opensDoors: ['door-1'], disablesCameras: ['cam-1'] }
    ],
    doors: [
      { id: 'door-1', x: 310, y: 190, width: 40, height: 120, open: false }
    ]
  },
  {
    id: 20,
    code: '20',
    stage: 'STAGE 5 // MASTER HACKER',
    title: 'FINAL BREACH',
    difficulty: 'Master',
    description: 'The central mainframe vault. Combine every stealth and laser skill to escape.',
    objective: 'Hack the Vault Terminal (F), power both mainframe receivers, and enter the FINAL EXIT.',
    hint: 'Hack the Terminal at top-left, set Splitter SP-1 to 45° and Mirror M1 to 45°, then time the patrol to the EXIT!',
    timeLimit: 85,
    optimalMoves: 6,
    playerSpawn: { x: 105, y: 455 },
    exit: { x: 830, y: 100, width: 62, height: 62, unlocked: false },
    emitters: [{ x: 54, y: 280, angleDeg: 0, active: true }],
    receivers: [
      { id: 'rec-20a', x: 825, y: 280, radius: 24 },
      { id: 'rec-20b', x: 825, y: 455, radius: 24 }
    ],
    mirrors: [
      { id: 'm1', x: 460, y: 455, length: 78, angleDeg: 0, movable: false, rotatable: true }
    ],
    splitters: [
      { id: 'sp-1', x: 460, y: 280, length: 78, angleDeg: 0, movable: false, rotatable: true, kind: 'splitter' }
    ],
    blockers: [
      { id: 'w-1', x: 290, y: 40, width: 40, height: 165, kind: 'wall' },
      { id: 'w-2', x: 290, y: 330, width: 40, height: 210, kind: 'wall' },
      { id: 'mov-1', x: 640, y: 170, width: 44, height: 68, kind: 'moving', speed: 95, path: [{ x: 640, y: 170 }, { x: 640, y: 350 }] },
      { id: 'haz-1', x: 520, y: 504, width: 150, height: 24, kind: 'hazard' }
    ],
    cameras: [
      { id: 'cam-1', x: 740, y: 65, baseAngleDeg: 115, sweepDeg: 30, sweepSpeed: 1.45, fovDeg: 40, range: 215 }
    ],
    terminals: [
      { id: 'term-1', x: 165, y: 115, activated: false, opensDoors: ['door-1'], disablesCameras: ['cam-1'] }
    ],
    doors: [
      { id: 'door-1', x: 290, y: 205, width: 40, height: 125, open: false }
    ]
  }
];

export function loadLevelInstance(levelId) {
  const def = LEVEL_DEFINITIONS.find((l) => l.id === levelId) || LEVEL_DEFINITIONS[0];
  return {
    id: def.id,
    code: def.code,
    stage: def.stage,
    title: def.title,
    difficulty: def.difficulty,
    description: def.description,
    objective: def.objective,
    hint: def.hint,
    timeLimit: def.timeLimit,
    optimalMoves: def.optimalMoves,
    visibilityRadius: def.visibilityRadius ?? null,
    playerSpawn: { ...def.playerSpawn },
    exit: def.exit ? { ...def.exit, unlocked: false } : null,
    emitters: def.emitters.map((e) => ({ ...e })),
    receivers: def.receivers.map((r) => ({ ...r, activated: false })),
    mirrors: def.mirrors.map((m) => createMirror(m)),
    splitters: (def.splitters || []).map((s) => createMirror({ ...s, kind: 'splitter' })),
    blockers: def.blockers.map((b) => createBlocker(b)),
    cameras: (def.cameras || []).map((c) => createCamera(c)),
    terminals: (def.terminals || []).map((t) => ({ ...t, activated: false })),
    doors: (def.doors || []).map((d) => ({ ...d, open: false })),
    roomBounds: { ...ROOM_BOUNDS }
  };
}
