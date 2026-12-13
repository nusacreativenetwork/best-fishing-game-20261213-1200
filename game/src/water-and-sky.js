// Sky and water carry the mood: gradient heavens that turn with the day,
// a sun (or moon) with its reflection path, distant islands and a
// lighthouse, layered animated waves, light rays and rising bubbles.
// Each spot re-dresses the underwater world — coral, roots, or the deep.

import { WATER_Y } from './cast-and-bobber.js';

export function drawSky(ctx, W, phase, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  phase.sky.forEach((color, i) => grad.addColorStop(i / (phase.sky.length - 1), color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  if (phase.id === 'night' || phase.id === 'dawn') drawStars(ctx, W, phase.id === 'night' ? 0.9 : 0.35, time);

  // Sun or moon with a soft halo.
  const sx = phase.sun.x * W;
  const sy = phase.sun.y * WATER_Y;
  const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, phase.sun.r * 4.2);
  halo.addColorStop(0, phase.id === 'night' ? 'rgba(210,225,255,0.35)' : 'rgba(255,190,110,0.55)');
  halo.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - phase.sun.r * 4.2, sy - phase.sun.r * 4.2, phase.sun.r * 8.4, phase.sun.r * 8.4);
  ctx.fillStyle = phase.sun.color;
  ctx.beginPath();
  ctx.arc(sx, sy, phase.sun.r, 0, Math.PI * 2);
  ctx.fill();
  if (phase.id === 'night') {
    ctx.fillStyle = 'rgba(180,195,220,0.5)';
    for (const [dx, dy, r] of [[-9, -6, 6], [8, 8, 4.5], [12, -11, 3.5]]) {
      ctx.beginPath(); ctx.arc(sx + dx, sy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  drawClouds(ctx, W, phase, time);
  drawIslands(ctx, W, phase, time);
  drawBirds(ctx, W, phase, time);
}

function drawStars(ctx, W, alpha, time) {
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173) % W) + Math.sin(i * 7.3) * 6;
    const y = ((i * 97) % 210) + 8;
    const tw = 0.55 + 0.45 * Math.sin(time * 2 + i * 1.7);
    ctx.globalAlpha = alpha * tw * (1 - y / 260);
    ctx.beginPath();
    ctx.arc(x, y, i % 7 === 0 ? 2 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawClouds(ctx, W, phase, time) {
  const tint = phase.id === 'night' ? 'rgba(30,42,78,0.85)'
    : phase.id === 'noon' ? 'rgba(255,255,255,0.92)'
    : 'rgba(255,214,190,0.88)';
  ctx.fillStyle = tint;
  const clouds = [[0.16, 58, 1], [0.44, 96, 0.75], [0.68, 44, 0.9], [0.9, 120, 0.65], [0.3, 150, 0.55]];
  for (const [fx, y, s] of clouds) {
    const x = ((fx * W + time * 7 * s) % (W + 260)) - 130;
    for (const [dx, dy, r] of [[-52, 8, 24], [-24, -4, 32], [8, -12, 38], [40, -2, 30], [64, 9, 21], [0, 10, 34]]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(x + 4 * s, y + 13 * s, 72 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawIslands(ctx, W, phase, time) {
  const far = phase.id === 'night' ? '#16233f' : phase.id === 'noon' ? '#7fb2c9' : '#5d4a72';
  const near = phase.id === 'night' ? '#0e1930' : phase.id === 'noon' ? '#4e8aa8' : '#40355c';
  // Far island chain.
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(430, WATER_Y);
  ctx.quadraticCurveTo(560, WATER_Y - 58, 690, WATER_Y - 30);
  ctx.quadraticCurveTo(800, WATER_Y - 66, 930, WATER_Y - 24);
  ctx.quadraticCurveTo(1040, WATER_Y - 44, 1160, WATER_Y);
  ctx.closePath();
  ctx.fill();
  // Near headland with the lighthouse.
  ctx.fillStyle = near;
  ctx.beginPath();
  ctx.moveTo(1020, WATER_Y);
  ctx.quadraticCurveTo(1120, WATER_Y - 92, 1210, WATER_Y - 70);
  ctx.quadraticCurveTo(1260, WATER_Y - 56, W, WATER_Y - 30);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  drawLighthouse(ctx, 1168, WATER_Y - 66, phase, time);
}

function drawLighthouse(ctx, x, baseY, phase, time) {
  const h = 86;
  ctx.save();
  ctx.translate(x, baseY);
  // Rotating beam after dark.
  if (phase.id === 'night' || phase.id === 'dusk') {
    const a = Math.sin(time * 0.45) * 0.5 - 2.75;
    const beam = ctx.createLinearGradient(0, -h, Math.cos(a) * 340, -h + Math.sin(a) * 340);
    beam.addColorStop(0, 'rgba(255,240,180,0.4)');
    beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(Math.cos(a - 0.07) * 340, -h + Math.sin(a - 0.07) * 340);
    ctx.lineTo(Math.cos(a + 0.07) * 340, -h + Math.sin(a + 0.07) * 340);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#e8e2d4' : '#c94f42';
    const wBot = 17 - i * 2.2;
    const wTop = 17 - (i + 1) * 2.2;
    const yBot = -i * (h / 4);
    const yTop = -(i + 1) * (h / 4);
    ctx.beginPath();
    ctx.moveTo(-wBot, yBot); ctx.lineTo(wBot, yBot);
    ctx.lineTo(wTop, yTop); ctx.lineTo(-wTop, yTop);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2b3442';
  ctx.fillRect(-9, -h - 13, 18, 13);
  ctx.fillStyle = phase.id === 'noon' ? '#bcd6e2' : '#ffe9a3';
  ctx.fillRect(-6, -h - 10, 12, 8);
  ctx.beginPath();
  ctx.moveTo(-12, -h - 13); ctx.lineTo(0, -h - 26); ctx.lineTo(12, -h - 13);
  ctx.closePath();
  ctx.fillStyle = '#8c352c';
  ctx.fill();
  ctx.restore();
}

function drawBirds(ctx, W, phase, time) {
  if (phase.id === 'night') return;
  ctx.strokeStyle = phase.id === 'noon' ? 'rgba(40,70,100,0.55)' : 'rgba(45,35,70,0.6)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x = ((i * 271 + time * (16 + i * 3)) % (W + 120)) - 60;
    const y = 66 + (i % 3) * 34 + Math.sin(time * 1.4 + i * 2.1) * 7;
    const flap = Math.sin(time * 7 + i * 1.9) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 13, y + flap);
    ctx.stroke();
  }
}

export function drawWater(ctx, W, H, spot, phase, time) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(0.45, spot.water[1]);
  grad.addColorStop(1, spot.water[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Sun/moon glitter path on the surface.
  const sx = phase.sun.x * W;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 42; i++) {
    const y = WATER_Y + 8 + i * 7.5;
    const spread = 26 + i * 4.6;
    const wob = Math.sin(time * 2.2 + i * 1.9) * spread * 0.5;
    const len = 16 + ((i * 41) % 46);
    ctx.fillStyle = phase.id === 'night' ? 'rgba(190,215,255,0.16)' : 'rgba(255,205,130,0.20)';
    ctx.beginPath();
    ctx.ellipse(sx + wob, y, len, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawUnderwaterSet(ctx, W, H, spot, phase, time);

  // Layered surface waves.
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    const baseY = WATER_Y + layer * 13;
    const amp = 4.5 - layer;
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= W; x += 16) {
      ctx.lineTo(x, baseY + Math.sin(x * 0.021 + time * (1.5 + layer * 0.5) + layer * 2) * amp);
    }
    ctx.strokeStyle = `rgba(235,250,255,${0.5 - layer * 0.14})`;
    ctx.lineWidth = 2.4 - layer * 0.5;
    ctx.stroke();
  }
  // Foam flecks drifting.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 197 + time * (11 + (i % 5) * 4)) % W);
    const y = WATER_Y + 12 + ((i * 61) % 130);
    ctx.beginPath();
    ctx.ellipse(x, y, 7 + (i % 4) * 3, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawUnderwaterSet(ctx, W, H, spot, phase, time) {
  // God rays.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rayAlpha = phase.id === 'night' ? 0.035 : 0.09;
  for (let i = 0; i < 5; i++) {
    const x = 430 + i * 185 + Math.sin(time * 0.3 + i) * 22;
    const grad = ctx.createLinearGradient(x, WATER_Y, x - 90, H);
    grad.addColorStop(0, `rgba(255,250,220,${rayAlpha})`);
    grad.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y);
    ctx.lineTo(x + 58, WATER_Y);
    ctx.lineTo(x - 30, H);
    ctx.lineTo(x - 120, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Sandy / rocky floor.
  ctx.fillStyle = 'rgba(8,30,42,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H - 26);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, H - 26 - Math.abs(Math.sin(x * 0.011)) * 20);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  if (spot.id === 'coral-reef') drawCoral(ctx, W, H, time);
  if (spot.id === 'mangrove-shade') drawMangroveRoots(ctx, W, H, time);
  if (spot.id === 'deep-channel') drawDeepRocks(ctx, W, H, time);
  if (spot.id === 'old-pier') drawKelp(ctx, W, H, time);

  // Rising bubbles.
  ctx.strokeStyle = 'rgba(220,245,255,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 20; i++) {
    const x = 380 + ((i * 149) % 830) + Math.sin(time * 2 + i * 3) * 5;
    const y = H - 30 - ((time * (16 + (i % 4) * 7) + i * 67) % 330);
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawCoral(ctx, W, H, time) {
  const corals = [[520, '#e05e8a'], [700, '#f2a65a'], [880, '#e05e4e'], [1060, '#b565b8'], [620, '#f28a6b']];
  for (const [x, color] of corals) {
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    for (let b = 0; b < 6; b++) {
      const sway = Math.sin(time * 1.2 + b + x) * 4;
      ctx.lineWidth = 9 - b;
      ctx.beginPath();
      ctx.moveTo(x, H - 24);
      ctx.quadraticCurveTo(x + (b - 2.5) * 15, H - 70, x + (b - 2.5) * 26 + sway, H - 108 - (b % 3) * 16);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x + (b - 2.5) * 26 + sway, H - 108 - (b % 3) * 16, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Anemone dots.
  ctx.fillStyle = 'rgba(255,190,220,0.8)';
  for (let i = 0; i < 24; i++) {
    const x = 460 + ((i * 83) % 760);
    ctx.beginPath();
    ctx.arc(x, H - 34 - ((i * 37) % 26), 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMangroveRoots(ctx, W, H, time) {
  ctx.strokeStyle = 'rgba(38,52,34,0.9)';
  ctx.lineCap = 'round';
  for (const baseX of [500, 760, 1030]) {
    for (let r = 0; r < 5; r++) {
      ctx.lineWidth = 11 - r;
      ctx.beginPath();
      ctx.moveTo(baseX + (r - 2) * 12, WATER_Y - 6);
      ctx.quadraticCurveTo(baseX + (r - 2) * 46, WATER_Y + 150, baseX + (r - 2) * 74, H - 18);
      ctx.stroke();
    }
    // Leaf canopy dipping into frame.
    ctx.fillStyle = 'rgba(34,84,52,0.92)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(baseX + (i - 3) * 34, WATER_Y - 14 - Math.abs(i - 3) * -4, 40, 17, (i - 3) * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  void time;
}

function drawDeepRocks(ctx, W, H, time) {
  ctx.fillStyle = 'rgba(10,26,44,0.85)';
  for (const [x, w, h] of [[560, 150, 120], [820, 210, 160], [1090, 170, 105]]) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, H);
    ctx.lineTo(x - w * 0.28, H - h);
    ctx.lineTo(x + w * 0.08, H - h - 26);
    ctx.lineTo(x + w * 0.36, H - h * 0.7);
    ctx.lineTo(x + w / 2, H);
    ctx.closePath();
    ctx.fill();
  }
  // Bioluminescent specks in the deep.
  for (let i = 0; i < 30; i++) {
    const x = 420 + ((i * 131) % 800);
    const y = WATER_Y + 130 + ((i * 71) % 250);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.6 + i * 2.3));
    ctx.fillStyle = `rgba(130,240,255,${0.55 * tw})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKelp(ctx, W, H, time) {
  ctx.strokeStyle = 'rgba(36,110,80,0.75)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = 450 + i * 92;
    const sway = Math.sin(time * 1.1 + i * 1.6) * 13;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, H - 22);
    ctx.quadraticCurveTo(x + sway, H - 110, x + sway * 1.7, H - 185 - (i % 3) * 26);
    ctx.stroke();
    ctx.fillStyle = 'rgba(52,140,96,0.7)';
    for (let leaf = 0; leaf < 4; leaf++) {
      const ly = H - 70 - leaf * 38;
      ctx.beginPath();
      ctx.ellipse(x + sway * (leaf / 3) + (leaf % 2 ? 13 : -13), ly, 15, 6, leaf % 2 ? 0.6 : -0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
