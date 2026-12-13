// Underwater silhouettes: the fish you can almost see. Shadows cruise
// the spot, drift toward a landed bobber, dart on a surge, and thrash
// near the surface in a fight — the water tells you what is happening.

import { WATER_Y } from './cast-and-bobber.js';
import { clamp } from './seeded-random.js';

export function createShadows(rng, count = 6) {
  const shadows = [];
  for (let i = 0; i < count; i++) {
    shadows.push({
      x: rng.range(420, 1180), y: WATER_Y + rng.range(55, 300),
      dir: rng.chance(0.5) ? 1 : -1, speed: rng.range(14, 38),
      size: rng.range(22, 46), phase: rng.range(0, Math.PI * 2),
      curious: false,
    });
  }
  return shadows;
}

// mode: 'cruise' | 'approach' (toward bobber) | 'scatter' | 'fight'
export function stepShadows(shadows, dt, mode, focusX, time) {
  shadows.forEach((s, i) => {
    const wobble = Math.sin(time * 1.7 + s.phase) * 9;
    if (mode === 'approach' && i === 0) {
      // The interested fish: circles in under the bobber.
      const targetX = focusX + Math.sin(time * 0.9) * 54;
      const targetY = WATER_Y + 44 + Math.cos(time * 1.3) * 12;
      s.x += clamp(targetX - s.x, -1, 1) * Math.min(Math.abs(targetX - s.x), 95 * dt);
      s.y += clamp(targetY - s.y, -1, 1) * Math.min(Math.abs(targetY - s.y), 60 * dt);
      s.dir = targetX >= s.x ? 1 : -1;
      s.curious = true;
    } else if (mode === 'scatter') {
      s.x += s.dir * 190 * dt;
      s.y += 26 * dt;
      s.curious = false;
    } else if (mode === 'fight' && i === 0) {
      s.x += clamp(focusX - s.x, -1, 1) * Math.min(Math.abs(focusX - s.x), 260 * dt);
      s.y += clamp(WATER_Y + 38 - s.y, -1, 1) * Math.min(Math.abs(WATER_Y + 38 - s.y), 130 * dt);
      s.dir = focusX >= s.x ? 1 : -1;
      s.curious = true;
    } else {
      s.x += s.dir * s.speed * dt;
      s.y += Math.sin(time * 0.8 + s.phase) * 7 * dt;
      s.curious = false;
    }
    if (s.x < 350) { s.x = 350; s.dir = 1; }
    if (s.x > 1230) { s.x = 1230; s.dir = -1; }
    s.y = clamp(s.y + wobble * dt * 0.4, WATER_Y + 30, 665);
  });
  return shadows;
}

export function drawShadow(ctx, s, time, alpha = 0.34) {
  const tail = Math.sin(time * 6 + s.phase) * 0.28;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(s.dir, 1);
  ctx.fillStyle = `rgba(6,26,38,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, s.size, s.size * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s.size * 0.9, 0);
  ctx.lineTo(-s.size * 1.45, -s.size * (0.42 + tail));
  ctx.lineTo(-s.size * 1.45, s.size * (0.42 - tail));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
