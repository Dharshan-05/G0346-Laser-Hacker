import { getMirrorSegment } from './mirror.js';

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 580;

export function renderScene(ctx, level, laserResult, particles, timeSec, selectedMirrorId) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawRoomBackdrop(ctx, level.roomBounds);
  drawPatrolTracks(ctx, level.blockers);
  drawHackerOperative(ctx, level.hackerPos, timeSec);
  drawBlockers(ctx, level.blockers, timeSec);
  drawReceiver(ctx, level.receiver, laserResult?.receiverHitId === level.receiver.id, timeSec);
  drawEmitter(ctx, level.emitter, timeSec);
  drawMirrors(ctx, level.mirrors, selectedMirrorId, timeSec);
  drawLaserBeams(ctx, laserResult, timeSec);
  particles.render(ctx);
  drawIndustrialFrame(ctx, level.roomBounds);
}

function drawRoomBackdrop(ctx, bounds) {
  // Outer metal shell
  ctx.fillStyle = '#0c0f15';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Inner floor
  const grad = ctx.createRadialGradient(480, 290, 40, 480, 290, 560);
  grad.addColorStop(0, '#171c26');
  grad.addColorStop(0.7, '#0f131a');
  grad.addColorStop(1, '#080a0f');
  ctx.fillStyle = grad;
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);

  // Tiled industrial grid
  const tile = 48;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = bounds.x; x <= bounds.x + bounds.width; x += tile) {
    ctx.moveTo(x, bounds.y);
    ctx.lineTo(x, bounds.y + bounds.height);
  }
  for (let y = bounds.y; y <= bounds.y + bounds.height; y += tile) {
    ctx.moveTo(bounds.x, y);
    ctx.lineTo(bounds.x + bounds.width, y);
  }
  ctx.stroke();
}

function drawIndustrialFrame(ctx, bounds) {
  ctx.save();
  ctx.strokeStyle = '#313a4a';
  ctx.lineWidth = 6;
  ctx.strokeRect(bounds.x - 3, bounds.y - 3, bounds.width + 6, bounds.height + 6);

  ctx.strokeStyle = '#536075';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);

  // Corner rivets
  const rivets = [
    [bounds.x - 16, bounds.y - 16],
    [bounds.x + bounds.width + 16, bounds.y - 16],
    [bounds.x - 16, bounds.y + bounds.height + 16],
    [bounds.x + bounds.width + 16, bounds.y + bounds.height + 16]
  ];
  ctx.fillStyle = '#475266';
  for (const [rx, ry] of rivets) {
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPatrolTracks(ctx, blockers) {
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = 'rgba(255, 50, 65, 0.28)';
  ctx.lineWidth = 2;
  for (const b of blockers) {
    if (b.kind !== 'moving' || !b.path || b.path.length < 2) continue;
    ctx.beginPath();
    for (let i = 0; i < b.path.length; i++) {
      const cx = b.path[i].x + b.width / 2;
      const cy = b.path[i].y + b.height / 2;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawHackerOperative(ctx, pos, timeSec) {
  if (!pos) return;
  ctx.save();
  const pulse = 0.8 + Math.sin(timeSec * 3.2) * 0.2;

  // Glowing cyan floor pad
  ctx.strokeStyle = `rgba(56, 210, 255, ${0.7 * pulse})`;
  ctx.lineWidth = 2;
  ctx.shadowColor = '#38d2ff';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y + 24, 24, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.shadowBlur = 0;
  // Cloaked hacker silhouette
  ctx.fillStyle = '#181c24';
  ctx.strokeStyle = '#3b4558';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pos.x - 13, pos.y + 20);
  ctx.lineTo(pos.x - 9, pos.y - 6);
  ctx.quadraticCurveTo(pos.x, pos.y - 22, pos.x + 9, pos.y - 6);
  ctx.lineTo(pos.x + 13, pos.y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hood + red glowing eyes
  ctx.fillStyle = '#0b0d12';
  ctx.beginPath();
  ctx.arc(pos.x, pos.y - 10, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff1e2d';
  ctx.shadowColor = '#ff1e2d';
  ctx.shadowBlur = 6;
  ctx.fillRect(pos.x - 4, pos.y - 11, 3, 2);
  ctx.fillRect(pos.x + 1, pos.y - 11, 3, 2);
  ctx.restore();
}

function drawBlockers(ctx, blockers, timeSec) {
  for (const b of blockers) {
    ctx.save();
    if (b.kind === 'hazard') {
      // Red floor alarm bar
      const glow = 0.7 + Math.sin(timeSec * 6) * 0.3;
      ctx.fillStyle = '#24080c';
      ctx.strokeStyle = `rgba(255, 30, 45, ${glow})`;
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff1e2d';
      ctx.shadowBlur = 12;
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.strokeRect(b.x, b.y, b.width, b.height);

      // Diagonal hazard stripes
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 30, 45, 0.45)';
      for (let sx = b.x + 8; sx < b.x + b.width - 12; sx += 22) {
        ctx.fillRect(sx, b.y + 4, 10, b.height - 8);
      }
    } else if (b.kind === 'moving') {
      // Moving security blocker
      ctx.fillStyle = '#1f2532';
      ctx.strokeStyle = '#ff3b4a';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(255, 30, 45, 0.45)';
      ctx.shadowBlur = 10;
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.strokeRect(b.x, b.y, b.width, b.height);

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ff1e2d';
      ctx.fillRect(b.x + 6, b.y + b.height / 2 - 3, b.width - 12, 6);
    } else {
      // Static metallic pillar
      const grad = ctx.createLinearGradient(b.x, b.y, b.x + b.width, b.y + b.height);
      grad.addColorStop(0, '#2a3140');
      grad.addColorStop(1, '#141821');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#4c576b';
      ctx.lineWidth = 2;
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.strokeRect(b.x, b.y, b.width, b.height);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeRect(b.x + 6, b.y + 6, b.width - 12, b.height - 12);
    }
    ctx.restore();
  }
}

function drawEmitter(ctx, emitter, timeSec) {
  ctx.save();
  ctx.translate(emitter.x, emitter.y);

  // Wall-mounted metallic housing
  ctx.fillStyle = '#252c38';
  ctx.strokeStyle = '#738096';
  ctx.lineWidth = 2;
  ctx.fillRect(-16, -20, 26, 40);
  ctx.strokeRect(-16, -20, 26, 40);

  // Glowing crimson lens
  const pulse = 0.85 + Math.sin(timeSec * 8) * 0.15;
  ctx.fillStyle = '#ff1e2d';
  ctx.shadowColor = '#ff1e2d';
  ctx.shadowBlur = 18 * pulse;
  ctx.beginPath();
  ctx.arc(8, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawReceiver(ctx, receiver, activated, timeSec) {
  ctx.save();
  ctx.translate(receiver.x, receiver.y);

  const color = activated ? '#18e66d' : '#1ea858';
  const glow = activated ? 28 : 14;
  const r = receiver.radius;

  // Outer housing square
  ctx.fillStyle = '#0e1e16';
  ctx.strokeStyle = color;
  ctx.lineWidth = activated ? 3 : 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = glow;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.strokeRect(-r, -r, r * 2, r * 2);

  // Inner core ring
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
  ctx.stroke();

  // Pulsing core dot
  const coreScale = activated ? 1 + Math.sin(timeSec * 10) * 0.15 : 0.8;
  ctx.fillStyle = activated ? '#b8ffd6' : '#18e66d';
  ctx.beginPath();
  ctx.arc(0, 0, 7 * coreScale, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMirrors(ctx, mirrors, selectedMirrorId, timeSec) {
  for (const m of mirrors) {
    const { p1, p2 } = getMirrorSegment(m);
    const isSelected = m.id === selectedMirrorId;

    ctx.save();

    // Selection ring
    if (isSelected) {
      const pulse = 0.7 + Math.sin(timeSec * 6) * 0.3;
      ctx.strokeStyle = `rgba(255, 45, 62, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.length * 0.58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Mirror backing plate
    ctx.strokeStyle = '#4f5d73';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Reflective glass edge
    ctx.strokeStyle = isSelected ? '#ffffff' : '#9be8ff';
    ctx.shadowColor = isSelected ? '#ff3848' : '#7ae3ff';
    ctx.shadowBlur = isSelected ? 14 : 9;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Center pivot hub
    ctx.shadowBlur = 0;
    ctx.fillStyle = m.movable ? '#ff4d5a' : '#cfd8e3';
    ctx.beginPath();
    ctx.arc(m.x, m.y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawLaserBeams(ctx, laserResult, timeSec) {
  if (!laserResult || !laserResult.segments.length) return;
  const pulse = 0.88 + Math.sin(timeSec * 14) * 0.12;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Wide crimson outer bloom
  ctx.strokeStyle = `rgba(255, 20, 38, ${0.42 * pulse})`;
  ctx.shadowColor = '#ff1e2d';
  ctx.shadowBlur = 22;
  ctx.lineWidth = 10;
  ctx.beginPath();
  for (const seg of laserResult.segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Pass 2: Bright red mid-beam
  ctx.strokeStyle = '#ff2a39';
  ctx.shadowBlur = 10;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  for (const seg of laserResult.segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Pass 3: White-hot inner core
  ctx.strokeStyle = '#ffe6e8';
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (const seg of laserResult.segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Impact point flares
  for (const pt of laserResult.impactPoints) {
    const color = pt.type === 'receiver' ? '#18e66d' : '#ff4d5a';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
