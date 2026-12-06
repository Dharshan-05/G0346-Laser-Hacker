export function createParticleSystem() {
  const particles = [];

  function spawn(x, y, options = {}) {
    const count = options.count ?? 6;
    const color = options.color ?? '#ff3b4a';
    const speedMin = options.speedMin ?? 25;
    const speedMax = options.speedMax ?? 110;
    const lifeMax = options.life ?? 0.45;
    const size = options.size ?? 2.4;

    for (let i = 0; i < count; i++) {
      if (particles.length > 220) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: lifeMax * (0.6 + Math.random() * 0.4),
        maxLife: lifeMax,
        color,
        size: size * (0.7 + Math.random() * 0.6)
      });
    }
  }

  function update(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }
  }

  function clear() {
    particles.length = 0;
  }

  function render(ctx) {
    ctx.save();
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return { spawn, update, clear, render };
}
