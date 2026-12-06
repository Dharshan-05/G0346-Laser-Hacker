# G0346: LASER HACKER

**Genre:** Stealth / Puzzle  
**Platform:** Desktop & Mobile Web Browser (HTML5 Canvas + ES Modules + CSS)

Redirect security laser beams using interactive mirrors to disarm the facility alarm receiver while avoiding moving security blockers and hazard tripwires.

## Features

- **Reference-Accurate Cyberpunk Stealth UI**: Deep black/charcoal industrial surfaces, crimson neon laser glow, metallic chamfered controls, and dedicated screens for Main Menu, Level Select, Instructions, Settings, Gameplay HUD, Pause, Level Complete, and Game Over.
- **Deterministic Laser Raycasting & Reflection Physics**: Real vector reflection ($r = d - 2(d \cdot n)n$) with unified rendering and collision geometry, multi-bounce support, origin offset, and infinite-reflection protection.
- **Two Playable Levels**:
  - **Level 01 — Training Protocol**: Introductory single-mirror reflection puzzle with no time limit.
  - **Level 02 — Moving Security**: Multi-mirror routing with moving security blockers, movable mirror dragging, and a countdown timer.
- **Audio & Visual Polish**: Web Audio API procedural sound effects, subtle electronic ambience, particle sparks, and pulsing laser bloom.
- **Persistent Progress**: Best scores, star ratings, unlocked levels, and audio/hint settings saved to `localStorage`.

## Controls

### Desktop
- **Left Click**: Select mirror
- **Drag**: Reposition movable mirror (Level 02)
- **Right Click** or **R**: Rotate selected mirror (`+15°`)
- **Q / E**: Fine-rotate selected mirror (`-5°` / `+5°`)
- **H**: Toggle hint panel
- **ESC**: Pause / Resume

### Mobile / Touch
- **Tap**: Select mirror
- **Drag**: Move supported mirror
- **On-Screen Rotate Bar**: `-15°`, `-5°`, `+5°`, `+15°`

## Running Locally

Requires **Node.js 18+** (zero external npm dependencies).

```bash
npm start
```

Then open `http://127.0.0.1:4173` in your browser.

## Running Automated Tests

```bash
npm test
```

## Project Structure

```text
├── index.html
├── style.css
├── package.json
├── README.md
├── assets/
│   └── backgrounds/
│       └── menu-bg.jpg
├── scripts/
│   └── server.js
├── src/
│   ├── main.js
│   ├── game.js
│   ├── state.js
│   ├── input.js
│   ├── renderer.js
│   ├── physics.js
│   ├── laser.js
│   ├── mirror.js
│   ├── blocker.js
│   ├── alarm.js
│   ├── collision.js
│   ├── levels.js
│   ├── audio.js
│   ├── particles.js
│   └── ui/
│       ├── menu.js
│       ├── hud.js
│       └── screens.js
└── tests/
    ├── physics.test.js
    └── game.test.js
```
