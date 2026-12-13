// Drawing each species so it looks like itself: a marlin's bill and sail,
// a parrotfish's beak, a puffer's balloon, a lanternfish's lamp. Fish
// face right; `size` is body length in pixels; `flop` bends the body.

export function drawFish(ctx, species, x, y, size, opts = {}) {
  const { flip = false, flop = 0, angle = 0, alpha = 1 } = opts;
  const c = species.colors;
  const L = size;
  const deep = bodyDepth(species.shape);
  const H = L * deep;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';

  const bend = Math.sin(flop) * L * 0.06;

  // Tail fin (forked for fast fish, round for slow ones).
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  if (species.shape === 'marlin' || species.shape === 'mackerel') {
    ctx.moveTo(-L * 0.42, bend * 0.4);
    ctx.lineTo(-L * 0.72, -H * 0.95 + bend);
    ctx.lineTo(-L * 0.6, bend * 0.6);
    ctx.lineTo(-L * 0.72, H * 0.95 + bend);
  } else if (species.shape === 'eel') {
    ctx.moveTo(-L * 0.45, 0);
    ctx.lineTo(-L * 0.78, bend);
    ctx.lineTo(-L * 0.45, H * 0.3);
  } else {
    ctx.moveTo(-L * 0.4, bend * 0.4);
    ctx.quadraticCurveTo(-L * 0.68, -H * 0.8 + bend, -L * 0.62, bend);
    ctx.quadraticCurveTo(-L * 0.68, H * 0.8 + bend, -L * 0.4, bend * 0.4);
  }
  ctx.closePath();
  ctx.fill();

  // Dorsal fin — the marlin gets a proper sail.
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  if (species.shape === 'marlin') {
    ctx.moveTo(-L * 0.28, -H * 0.42);
    ctx.quadraticCurveTo(-L * 0.05, -H * 1.38, L * 0.22, -H * 0.5);
    ctx.quadraticCurveTo(0, -H * 0.72, -L * 0.28, -H * 0.42);
  } else if (species.shape === 'puffer') {
    ctx.moveTo(-L * 0.1, -H * 0.48);
    ctx.quadraticCurveTo(0, -H * 0.78, L * 0.12, -H * 0.46);
  } else {
    ctx.moveTo(-L * 0.3, -H * 0.44);
    ctx.quadraticCurveTo(-L * 0.02, -H * 0.95, L * 0.24, -H * 0.48);
    ctx.quadraticCurveTo(-L * 0.05, -H * 0.6, -L * 0.3, -H * 0.44);
  }
  ctx.closePath();
  ctx.fill();

  // Body: nose at +L/2, tail joint at -L/2. Puffer and grouper are round,
  // minnow and mackerel are darts.
  const nose = species.shape === 'puffer' ? L * 0.42 : L * 0.5;
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, c.body);
  grad.addColorStop(0.55, c.body);
  grad.addColorStop(1, c.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.quadraticCurveTo(L * 0.28, -H * 0.62, -L * 0.08, -H * 0.52);
  ctx.quadraticCurveTo(-L * 0.38, -H * 0.4 + bend * 0.5, -L * 0.46, bend * 0.5);
  ctx.quadraticCurveTo(-L * 0.38, H * 0.4 + bend * 0.5, -L * 0.08, H * 0.52);
  ctx.quadraticCurveTo(L * 0.28, H * 0.62, nose, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,30,45,0.35)';
  ctx.lineWidth = Math.max(1.5, L * 0.012);
  ctx.stroke();

  drawPattern(ctx, species, L, H, bend);

  // Pectoral fin.
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  ctx.moveTo(L * 0.14, H * 0.12);
  ctx.quadraticCurveTo(-L * 0.02, H * 0.62, -L * 0.14, H * 0.5);
  ctx.quadraticCurveTo(L * 0.02, H * 0.28, L * 0.14, H * 0.12);
  ctx.closePath();
  ctx.fill();

  drawHead(ctx, species, L, H);
  ctx.restore();
}

function bodyDepth(shape) {
  switch (shape) {
    case 'puffer': return 0.86;
    case 'grouper': return 0.52;
    case 'parrot': return 0.5;
    case 'snapper': return 0.48;
    case 'carp': return 0.46;
    case 'perch': return 0.46;
    case 'archer': return 0.42;
    case 'catfish': return 0.4;
    case 'lantern': return 0.38;
    case 'marlin': return 0.34;
    case 'mackerel': return 0.32;
    case 'minnow': return 0.26;
    default: return 0.4;
  }
}

function drawPattern(ctx, species, L, H, bend) {
  const c = species.colors;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, bend * 0.3, L * 0.48, H * 0.56, 0, 0, Math.PI * 2);
  ctx.clip();
  if (species.shape === 'mackerel' || species.shape === 'perch' || species.shape === 'archer') {
    ctx.fillStyle = c.pattern;
    ctx.globalAlpha *= 0.75;
    for (let i = 0; i < 5; i++) {
      const bx = L * 0.32 - i * L * 0.16;
      ctx.beginPath();
      ctx.moveTo(bx, -H * 0.6);
      ctx.lineTo(bx - L * 0.055, -H * 0.6);
      ctx.lineTo(bx - L * 0.1, H * 0.6);
      ctx.lineTo(bx - L * 0.04, H * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.shape === 'carp') {
    ctx.fillStyle = c.pattern;
    const patches = [[0.22, -0.18, 0.16], [-0.05, 0.12, 0.2], [-0.3, -0.1, 0.13], [0.05, -0.3, 0.1]];
    for (const [px, py, pr] of patches) {
      ctx.beginPath();
      ctx.ellipse(px * L, py * H, pr * L, pr * H * 1.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.shape === 'grouper' || species.shape === 'puffer' || species.shape === 'snapper') {
    ctx.fillStyle = c.pattern;
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 16; i++) {
      const px = -L * 0.42 + ((i * 37) % 80) / 80 * L * 0.84;
      const py = -H * 0.4 + ((i * 53) % 70) / 70 * H * 0.8;
      ctx.beginPath();
      ctx.arc(px, py, L * (0.018 + ((i * 29) % 10) / 500), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.shape === 'lantern') {
    // Rows of glowing photophores along the flank.
    for (let i = 0; i < 7; i++) {
      const px = L * 0.36 - i * L * 0.12;
      const glow = ctx.createRadialGradient(px, H * 0.18, 0, px, H * 0.18, L * 0.06);
      glow.addColorStop(0, 'rgba(255,230,109,0.95)');
      glow.addColorStop(1, 'rgba(255,230,109,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, H * 0.18, L * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.shape === 'marlin') {
    ctx.strokeStyle = c.pattern;
    ctx.globalAlpha *= 0.8;
    ctx.lineWidth = Math.max(2, L * 0.02);
    for (let i = 0; i < 4; i++) {
      const bx = L * 0.2 - i * L * 0.17;
      ctx.beginPath();
      ctx.moveTo(bx, -H * 0.5);
      ctx.quadraticCurveTo(bx - L * 0.05, 0, bx, H * 0.5);
      ctx.stroke();
    }
  } else if (species.shape === 'minnow') {
    ctx.strokeStyle = c.pattern;
    ctx.lineWidth = Math.max(2, L * 0.03);
    ctx.beginPath();
    ctx.moveTo(-L * 0.42, 0);
    ctx.lineTo(L * 0.42, 0);
    ctx.stroke();
  } else if (species.shape === 'parrot') {
    ctx.fillStyle = c.pattern;
    ctx.globalAlpha *= 0.6;
    ctx.beginPath();
    ctx.ellipse(L * 0.3, -H * 0.05, L * 0.14, H * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHead(ctx, species, L, H) {
  const c = species.colors;
  // Gill curve.
  ctx.strokeStyle = 'rgba(10,30,45,0.4)';
  ctx.lineWidth = Math.max(1.5, L * 0.014);
  ctx.beginPath();
  ctx.arc(L * 0.16, 0, H * 0.44, -1.1, 1.1);
  ctx.stroke();

  if (species.shape === 'marlin') {
    // The bill.
    ctx.fillStyle = c.fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.44, -H * 0.1);
    ctx.lineTo(L * 0.95, -H * 0.02);
    ctx.lineTo(L * 0.44, H * 0.08);
    ctx.closePath();
    ctx.fill();
  }
  if (species.shape === 'parrot') {
    // The beak.
    ctx.fillStyle = '#f7e8c9';
    ctx.beginPath();
    ctx.moveTo(L * 0.4, -H * 0.16);
    ctx.quadraticCurveTo(L * 0.58, 0, L * 0.4, H * 0.18);
    ctx.quadraticCurveTo(L * 0.48, 0, L * 0.4, -H * 0.16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,40,0.6)';
    ctx.beginPath();
    ctx.moveTo(L * 0.44, 0);
    ctx.lineTo(L * 0.56, 0);
    ctx.stroke();
  }
  if (species.shape === 'catfish') {
    ctx.strokeStyle = c.pattern;
    ctx.lineWidth = Math.max(1.5, L * 0.012);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.44, H * 0.08 * s);
      ctx.quadraticCurveTo(L * 0.66, H * 0.3 * s, L * 0.6, H * 0.62 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(L * 0.42, H * 0.14 * s);
      ctx.quadraticCurveTo(L * 0.58, H * 0.44 * s, L * 0.46, H * 0.7 * s);
      ctx.stroke();
    }
  }
  if (species.shape === 'lantern') {
    // The dangling lamp.
    ctx.strokeStyle = c.fin;
    ctx.lineWidth = Math.max(1.5, L * 0.012);
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -H * 0.42);
    ctx.quadraticCurveTo(L * 0.52, -H * 0.85, L * 0.62, -H * 0.55);
    ctx.stroke();
    const glow = ctx.createRadialGradient(L * 0.62, -H * 0.5, 0, L * 0.62, -H * 0.5, L * 0.14);
    glow.addColorStop(0, 'rgba(255,240,170,1)');
    glow.addColorStop(0.35, 'rgba(255,220,90,0.85)');
    glow.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(L * 0.62, -H * 0.5, L * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  if (species.shape === 'puffer') {
    ctx.fillStyle = c.pattern;
    for (let i = 0; i < 9; i++) {
      const a = -2.4 + i * 0.55;
      const bx = Math.cos(a) * L * 0.4;
      const by = Math.sin(a) * H * 0.52;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a) * L * 0.07, by + Math.sin(a) * L * 0.07);
      ctx.lineTo(bx + L * 0.03, by + H * 0.05);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Mouth.
  ctx.strokeStyle = 'rgba(10,30,45,0.65)';
  ctx.lineWidth = Math.max(1.5, L * 0.014);
  ctx.beginPath();
  ctx.arc(L * 0.44, H * 0.06, L * 0.045, 0.4, 2.4);
  ctx.stroke();

  // Eye with a highlight — the fish is looking at you.
  const ex = L * 0.34;
  const ey = -H * 0.16;
  const er = Math.max(3, L * 0.038);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(ex + er * 0.25, ey, er * 0.58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ex + er * 0.45, ey - er * 0.3, er * 0.22, 0, Math.PI * 2); ctx.fill();
}

// A grey silhouette for species not yet caught in the log book.
export function drawSilhouette(ctx, species, x, y, size) {
  const ghost = { ...species, colors: { body: '#22303c', belly: '#22303c', fin: '#1a2631', pattern: '#22303c' } };
  drawFish(ctx, ghost, x, y, size, { alpha: 0.85 });
}
