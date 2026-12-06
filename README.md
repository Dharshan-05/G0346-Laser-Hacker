# G0346: LASER HACKER (20-Level Edition)

**Genre:** Stealth / Puzzle / Logic  
**Platform:** Desktop & Mobile Web Browser (HTML5 Canvas + ES Modules + CSS)

Infiltrate a 20-sector security facility: move your hacker operative with WASD or Arrow Keys, redirect security lasers using mirrors and splitters, hack terminals, evade sweeping security cameras and moving barriers, disarm alarm receivers, and reach the exit.

## Campaign (20 Playable Levels)

- **Stage 1 — Training (01–04)**: First Contact, Reflection Basics, Security Grid, First Breach
- **Stage 2 — Infiltration (05–08)**: Moving Barriers, Double Reflection, Camera Blind Spot, Timed Access
- **Stage 3 — Advanced Hacking (09–12)**: Multiple Emitters, Lockdown, Mirror Maze, Patrol Protocol
- **Stage 4 — High Security (13–16)**: Split Path, Dual Receiver, Security Network, Overload
- **Stage 5 — Master Hacker (17–20)**: Complex Reflection, Zero Visibility, Total Lockdown, Final Breach

## Controls

### Desktop
- **W A S D** or **Arrow Keys**: Move hacker operative (simultaneous 8-way normalized movement)
- **Left Click**: Select mirror or laser splitter
- **Mouse Drag**: Reposition movable mirrors
- **Q / E** or **Right Click**: Rotate selected mirror/splitter (`-15°` / `+15°`)
- **F / SPACE**: Hack nearby security terminal or enter unlocked exit
- **R**: Restart current level (with confirmation)
- **H**: Toggle tactical hint
- **ESC**: Pause / Resume

### Mobile / Touch
- **On-Screen D-Pad**: Move hacker operative
- **INTERACT Button**: Hack nearby terminal or enter exit
- **Tap / Drag**: Select or move supported mirrors
- **Rotate Bar**: `-15°`, `-5°`, `+5°`, `+15°`

## Running Locally

Requires **Node.js 18+** (zero external npm dependencies).

```bash
npm start
```

Open `http://127.0.0.1:4173` in your browser.

## Running Automated Tests

```bash
npm test
```

Runs 33 automated tests covering player movement (WASD/Arrows, diagonal normalization, wall/obstacle collision), laser physics (reflection, multi-bounce, splitters, max-reflection cap), persistence, and all 20 levels individually.
