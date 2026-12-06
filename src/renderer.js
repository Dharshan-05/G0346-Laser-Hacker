import { getMirrorSegment } from './mirror.js';
import { degToRad } from './physics.js';

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 580;

export function renderScene(
  ctx,
  level,
  player,
  laserResult,
  particles,
  timeSec,
  selectedMirrorId,
  nearbyInteractable = null
) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawRoomBackdrop(ctx, level.roomBounds);
  drawPatrolTracks(ctx, level.blockers);
  drawExitPortal(ctx, level.exit, timeSec);
  drawTerminals(ctx, level.terminals, timeSec);
  drawDoors(ctx, level.doors);
  drawBlockers(ctx, level.blockers, timeSec);
  drawCameras(ctx, level.cameras, timeSec);
  drawReceivers(ctx, level.receivers, laserResult?.receiverHitIds ?? [], timeSec);
  drawEmitters(ctx, level.emitters, timeSec);
  drawMirrors(ctx, level.mirrors, selectedMirrorId, timeSec, false);
  drawMirrors(ctx, level.splitters || [], selectedMirrorId, timeSec, true);
  drawPlayerOperative(ctx, player, timeSec);

  if (level.visibilityRadius) {
    drawVisibilityMask(ctx, level.roomBounds, player, level.visibilityRadius);
  }

  drawLaserBeams(ctx, laserResult, timeSec);
  particles.render(ctx);

  if (nearbyInteractable) {
    drawInteractPrompt(ctx, nearbyInteractable);
  }

  drawIndustrialFrame(ctx, level.roomBounds);
}

function drawRoomBackdrop(ctx, bounds) {
  ctx.fillStyle = '#0c0f15';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const grad = ctx.createRadialGradient(480, 290, 40, 480, 290, 560);
  grad.addColorStop(0, '#171c26');
  grad.addColorStop(0.7, '#0f131a');
  grad.addColorStop(1, '#080a0f');
  ctx.fillStyle = grad;
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);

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

function drawExitPortal(ctx, exit, timeSec) {
  if (!exit) return;
  ctx.save();
  const unlocked = Boolean(exit.unlocked);
  const pulse = 0.75 + Math.sin(timeSec * 5) * 0.25;
  const color = unlocked ? '#18e66d' : '#ff3b4a';

  ctx.fillStyle = unlocked ? 'rgba(24, 230, 109, 0.16)' : 'rgba(255, 30, 45, 0.1)';
  ctx.strokeStyle = color;
  ctx.lineWidth = unlocked ? 2.5 : 1.5;
  ctx.shadowColor = color;
  ctx.shadowBlur = unlocked ? 18 * pulse : 6;
  ctx.fillRect(exit.x, exit.y, exit.width, exit.height);
  ctx.strokeRect(exit.x, exit.y, exit.width, exit.height);

  ctx.shadowBlur = 0;
  ctx.fillStyle = color;
  ctx.font = '700 12px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(unlocked ? 'EXIT' : 'LOCKED', exit.x + exit.width / 2, exit.y + exit.height / 2);
  ctx.restore();
}

function drawTerminals(ctx, terminals, timeSec) {
  for (const t of terminals || []) {
    ctx.save();
    const color = t.activated ? '#18e66d' : '#38d2ff';
    const pulse = 0.8 + Math.sin(timeSec * 4) * 0.2;

    ctx.fillStyle = '#111924';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12 * pulse;
    ctx.fillRect(t.x - 16, t.y - 16, 32, 32);
    ctx.strokeRect(t.x - 16, t.y - 16, 32, 32);

    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    ctx.font = '700 11px "Share Tech Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.activated ? 'OK' : 'TERM', t.x, t.y);
    ctx.restore();
  }
}

function drawDoors(ctx, doors) {
  for (const d of doors || []) {
    ctx.save();
    if (d.open) {
      ctx.strokeStyle = 'rgba(24, 230, 109, 0.35)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(d.x, d.y, d.width, d.height);
    } else {
      ctx.fillStyle = '#2b1318';
      ctx.strokeStyle = '#ff3b4a';
      ctx.lineWidth = 2;
      ctx.fillRect(d.x, d.y, d.width, d.height);
      ctx.strokeRect(d.x, d.y, d.width, d.height);
    }
    ctx.restore();
  }
}

function drawCameras(ctx, cameras, timeSec) {
  for (const cam of cameras || []) {
    ctx.save();
    if (cam.active) {
      const startRad = degToRad(cam.currentAngleDeg - cam.fovDeg / 2);
      const endRad = degToRad(cam.currentAngleDeg + cam.fovDeg / 2);

      const grad = ctx.createRadialGradient(cam.x, cam.y, 10, cam.x, cam.y, cam.range);
      grad.addColorStop(0, 'rgba(255, 30, 45, 0.32)');
      grad.addColorStop(1, 'rgba(255, 30, 45, 0.03)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(cam.x, cam.y);
      ctx.arc(cam.x, cam.y, cam.range, startRad, endRad);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 60, 75, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Camera housing
    ctx.fillStyle = '#202733';
    ctx.strokeStyle = cam.active ? '#ff3b4a' : '#556070';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cam.x, cam.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const ledPulse = cam.active ? 0.6 + Math.sin(timeSec * 8) * 0.4 : 0.2;
    ctx.fillStyle = cam.active ? `rgba(255, 30, 45, ${ledPulse})` : '#444';
    ctx.beginPath();
    ctx.arc(cam.x, cam.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayerOperative(ctx, player, timeSec) {
  if (!player) return;
  ctx.save();
  const pulse = 0.8 + Math.sin(timeSec * 3.5) * 0.2;
  const bob = player.isMoving ? Math.sin(player.walkPhase) * 2.4 : Math.sin(timeSec * 2.5) * 0.8;

  // Cyan floor aura
  ctx.strokeStyle = `rgba(56, 210, 255, ${0.75 * pulse})`;
  ctx.lineWidth = 2;
  ctx.shadowColor = '#38d2ff';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 13, 18, 7, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.shadowBlur = 0;
  // Tactical cloak body
  ctx.fillStyle = '#181d26';
  ctx.strokeStyle = '#53627a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(player.x - 11, player.y + 12);
  ctx.lineTo(player.x - 8, player.y - 7 + bob);
  ctx.quadraticCurveTo(player.x, player.y - 19 + bob, player.x + 8, player.y - 7 + bob);
  ctx.lineTo(player.x + 11, player.y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hood
  ctx.fillStyle = '#0b0e14';
  ctx.beginPath();
  ctx.arc(player.x, player.y - 10 + bob, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Glowing red visor eyes oriented toward facing direction
  const eyeOffsetX = Math.cos(player.facingAngle) * 2.5;
  const eyeOffsetY = Math.sin(player.facingAngle) * 1.5;
  ctx.fillStyle = '#ff1e2d';
  ctx.shadowColor = '#ff1e2d';
  ctx.shadowBlur = 6;
  ctx.fillRect(player.x - 3.5 + eyeOffsetX, player.y - 11 + bob + eyeOffsetY, 2.8, 2);
  ctx.fillRect(player.x + 0.8 + eyeOffsetX, player.y - 11 + bob + eyeOffsetY, 2.8, 2);
  ctx.restore();
}

function drawVisibilityMask(ctx, bounds, player, radius) {
  ctx.save();
  const grad = ctx.createRadialGradient(player.x, player.y, radius * 0.25, player.x, player.y, radius);
  grad.addColorStop(0, 'rgba(5, 7, 10, 0)');
  grad.addColorStop(0.7, 'rgba(5, 7, 10, 0.68)');
  grad.addColorStop(1, 'rgba(5, 7, 10, 0.96)');
  ctx.fillStyle = grad;
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
  ctx.restore();
}

function drawBlockers(ctx, blockers, timeSec) {
  for (const b of blockers) {
    if (b.disabled) continue;
    ctx.save();
    if (b.kind === 'hazard') {
      const glow = 0.7 + Math.sin(timeSec * 6) * 0.3;
      ctx.fillStyle = '#24080c';
      ctx.strokeStyle = `rgba(255, 30, 45, ${glow})`;
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff1e2d';
      ctx.shadowBlur = 12;
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.strokeRect(b.x, b.y, b.width, b.height);

      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 30, 45, 0.45)';
      for (let sx = b.x + 8; sx < b.x + b.width - 12; sx += 22) {
        ctx.fillRect(sx, b.y + 4, 10, b.height - 8);
      }
    } else if (b.kind === 'moving') {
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

function drawEmitters(ctx, emitters, timeSec) {
  for (const emitter of emitters || []) {
    if (emitter.active === false) continue;
    ctx.save();
    ctx.translate(emitter.x, emitter.y);
    ctx.fillStyle = '#252c38';
    ctx.strokeStyle = '#738096';
    ctx.lineWidth = 2;
    ctx.fillRect(-16, -20, 26, 40);
    ctx.strokeRect(-16, -20, 26, 40);

    const pulse = 0.85 + Math.sin(timeSec * 8) * 0.15;
    ctx.fillStyle = '#ff1e2d';
    ctx.shadowColor = '#ff1e2d';
    ctx.shadowBlur = 18 * pulse;
    ctx.beginPath();
    ctx.arc(8, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawReceivers(ctx, receivers, hitIds, timeSec) {
  for (const receiver of receivers || []) {
    const activated = hitIds.includes(receiver.id);
    ctx.save();
    ctx.translate(receiver.x, receiver.y);

    const color = activated ? '#18e66d' : '#1ea858';
    const glow = activated ? 28 : 14;
    const r = receiver.radius;

    ctx.fillStyle = '#0e1e16';
    ctx.strokeStyle = color;
    ctx.lineWidth = activated ? 3 : 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.strokeRect(-r, -r, r * 2, r * 2);

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();

    const coreScale = activated ? 1 + Math.sin(timeSec * 10) * 0.15 : 0.8;
    ctx.fillStyle = activated ? '#b8ffd6' : '#18e66d';
    ctx.beginPath();
    ctx.arc(0, 0, 7 * coreScale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawMirrors(ctx, mirrors, selectedMirrorId, timeSec, isSplitter) {
  for (const m of mirrors || []) {
    const { p1, p2 } = getMirrorSegment(m);
    const isSelected = m.id === selectedMirrorId;

    ctx.save();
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

    ctx.strokeStyle = isSplitter ? '#5a4e26' : '#4f5d73';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    ctx.strokeStyle = isSplitter ? '#ffd166' : isSelected ? '#ffffff' : '#9be8ff';
    ctx.shadowColor = isSplitter ? '#ffd166' : isSelected ? '#ff3848' : '#7ae3ff';
    ctx.shadowBlur = isSelected ? 14 : 9;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = isSplitter ? '#ffd166' : m.movable ? '#ff4d5a' : '#cfd8e3';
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

  ctx.strokeStyle = '#ff2a39';
  ctx.shadowBlur = 10;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  for (const seg of laserResult.segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  ctx.strokeStyle = '#ffe6e8';
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (const seg of laserResult.segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  for (const pt of laserResult.impactPoints) {
    const color = pt.type === 'receiver' ? '#18e66d' : pt.type === 'splitter' ? '#ffd166' : '#ff4d5a';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawInteractPrompt(ctx, interactable) {
  const tx = interactable.target.x + (interactable.target.width ? interactable.target.width / 2 : 0);
  const ty = interactable.target.y - 24;
  ctx.save();
  ctx.font = '700 12px "Share Tech Mono", monospace';
  const w = ctx.measureText(interactable.label).width + 18;
  ctx.fillStyle = 'rgba(10, 14, 20, 0.9)';
  ctx.strokeStyle = '#38d2ff';
  ctx.lineWidth = 1.2;
  ctx.fillRect(tx - w / 2, ty - 12, w, 22);
  ctx.strokeRect(tx - w / 2, ty - 12, w, 22);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(interactable.label, tx, ty - 1);
  ctx.restore();
}
