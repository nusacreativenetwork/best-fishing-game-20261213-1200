// The pier and the angler: weathered planks, posts reflected in the
// water, a lantern, a creel, spot signs — and a silhouette fisher whose
// rod bends with the line's tension, so the fight reads in the body too.

import { WATER_Y } from './cast-and-bobber.js';
import { SPOTS } from './spots-and-times.js';

export const DECK_Y = 302;
export const ANGLER = { x: 228, y: DECK_Y };

export function drawPier(ctx, W, H, phase, time, spotId) {
  // Posts going into the water, with wobbly reflections.
  for (const px of [36, 128, 220, 300]) {
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(px, DECK_Y, 17, 190);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(px + 3, DECK_Y + 14, 3, 150);
    ctx.strokeStyle = 'rgba(230,248,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px + 8, WATER_Y + 168, 26 + Math.sin(time * 2 + px) * 4, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Cross braces.
  ctx.strokeStyle = '#3d2e20';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(44, DECK_Y + 120); ctx.lineTo(228, DECK_Y + 34);
  ctx.moveTo(136, DECK_Y + 128); ctx.lineTo(308, DECK_Y + 44);
  ctx.stroke();

  // Deck planks.
  for (let i = 0; i < 9; i++) {
    const x = i * 40 - 6;
    ctx.fillStyle = i % 2 ? '#7a5c3e' : '#86684a';
    ctx.fillRect(x, DECK_Y - 14, 38, 15);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, DECK_Y - 2, 38, 3);
    ctx.fillStyle = 'rgba(255,240,210,0.16)';
    ctx.fillRect(x, DECK_Y - 14, 38, 3);
  }
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(0, DECK_Y + 1, 356, 9);

  // Railing behind the angler.
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(6, DECK_Y - 62); ctx.lineTo(196, DECK_Y - 62);
  ctx.stroke();
  for (const px of [14, 74, 134, 190]) {
    ctx.beginPath();
    ctx.moveTo(px, DECK_Y - 14); ctx.lineTo(px, DECK_Y - 66);
    ctx.stroke();
  }

  drawLantern(ctx, 52, DECK_Y - 66, phase, time);
  drawCreel(ctx, 150, DECK_Y - 14);
  drawSpotSigns(ctx, spotId);
  void W; void H;
}

function drawLantern(ctx, x, y, phase, time) {
  ctx.strokeStyle = '#3d2e20';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 14); ctx.stroke();
  const lit = phase.id !== 'noon';
  if (lit) {
    const glow = ctx.createRadialGradient(x, y + 30, 0, x, y + 30, 74);
    glow.addColorStop(0, 'rgba(255,205,110,0.5)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 74, y - 44, 148, 148);
  }
  ctx.fillStyle = '#2b3442';
  ctx.fillRect(x - 11, y + 14, 22, 30);
  ctx.fillStyle = lit ? '#ffd98a' : '#aebfd0';
  const flicker = lit ? Math.sin(time * 11) * 1.4 : 0;
  ctx.beginPath();
  ctx.ellipse(x, y + 30, 6.5, 9 + flicker * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b3442';
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 14); ctx.lineTo(x, y + 4); ctx.lineTo(x + 14, y + 14);
  ctx.closePath(); ctx.fill();
}

function drawCreel(ctx, x, deckY) {
  // The fish basket: today's catch lives here until sold.
  ctx.fillStyle = '#9a743f';
  ctx.beginPath();
  ctx.moveTo(x - 26, deckY - 34);
  ctx.lineTo(x + 26, deckY - 34);
  ctx.lineTo(x + 20, deckY);
  ctx.lineTo(x - 20, deckY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,48,20,0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 25 + i * 2, deckY - 26 + i * 8);
    ctx.lineTo(x + 25 - i * 2, deckY - 26 + i * 8);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6d5128';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, deckY - 34, 24, Math.PI, 0);
  ctx.stroke();
  // A tail sticking out of the basket.
  ctx.fillStyle = '#7fb8c4';
  ctx.beginPath();
  ctx.moveTo(x + 6, deckY - 34);
  ctx.lineTo(x + 22, deckY - 52);
  ctx.lineTo(x + 24, deckY - 33);
  ctx.closePath(); ctx.fill();
}

// Clickable spot signs along the pier edge; returns their hit boxes.
export function spotSignBoxes() {
  return SPOTS.map((spot, i) => ({ spotId: spot.id, x: 14 + i * 90, y: 516, w: 84, h: 44 }));
}

function drawSpotSigns(ctx, activeSpotId) {
  ctx.textAlign = 'center';
  for (const box of spotSignBoxes()) {
    const spot = SPOTS.find((s) => s.id === box.spotId);
    const active = box.spotId === activeSpotId;
    ctx.fillStyle = active ? '#f2a65a' : 'rgba(24,44,58,0.82)';
    roundRect(ctx, box.x, box.y, box.w, box.h, 9);
    ctx.fill();
    ctx.strokeStyle = active ? '#fff0d6' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = active ? 2.6 : 1.4;
    ctx.stroke();
    ctx.fillStyle = active ? '#3a2410' : '#eaf4f8';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(`${spot.key} ${spot.name.split(' ')[0]}`, box.x + box.w / 2, box.y + 19);
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText(`${spot.name.split(' ').slice(1).join(' ')} · ${spot.depthM}m`, box.x + box.w / 2, box.y + 37);
  }
  ctx.textAlign = 'left';
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The angler and rod. `bend` 0..1 pulls the rod tip toward the fish;
// `pose` shifts the lean: aim | cast | fight | celebrate | idle.
// Returns the rod tip position the line should start from.
export function drawAngler(ctx, bend, pose, time) {
  const { x, y } = ANGLER;
  const lean = pose === 'fight' ? -7 - bend * 9 : pose === 'celebrate' ? 3 : pose === 'cast' ? 6 : 0;
  const bob = Math.sin(time * 1.8) * 1.6;
  const hipY = y - 58 + bob * 0.4;
  const shoulderX = x + lean;
  const shoulderY = y - 104 + bob * 0.4;

  ctx.save();
  ctx.lineCap = 'round';
  // Legs (waders) and boots.
  ctx.strokeStyle = '#2e4a3e';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x - 3, hipY); ctx.lineTo(x - 13, y - 6);
  ctx.moveTo(x + 5, hipY); ctx.lineTo(x + 17, y - 6);
  ctx.stroke();
  ctx.fillStyle = '#1e2b26';
  ctx.fillRect(x - 24, y - 9, 24, 9);
  ctx.fillRect(x + 8, y - 9, 26, 9);
  // Torso: waxed jacket.
  ctx.strokeStyle = '#b5542f';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(x, hipY + 6);
  ctx.lineTo(shoulderX, shoulderY);
  ctx.stroke();
  ctx.strokeStyle = '#8f3f20';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(x, hipY + 6);
  ctx.lineTo(x + lean * 0.5, (hipY + shoulderY) / 2 + 12);
  ctx.stroke();
  // Head with a wide-brim hat.
  const headX = shoulderX + 3;
  const headY = shoulderY - 17;
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(headX, headY, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8d9a8';
  ctx.beginPath(); ctx.ellipse(headX, headY - 8, 24, 6, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(headX, headY - 13, 13, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b5542f';
  ctx.fillRect(headX - 13, headY - 12, 26, 4.5);

  // Arms reaching to the rod grip.
  const gripX = shoulderX + 34;
  const gripY = shoulderY + 26;
  ctx.strokeStyle = '#a34a29';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 8);
  ctx.quadraticCurveTo(shoulderX + 24, shoulderY + 30, gripX, gripY);
  ctx.stroke();
  ctx.strokeStyle = '#8f3f20';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 2, shoulderY + 14);
  ctx.quadraticCurveTo(shoulderX + 16, shoulderY + 42, gripX - 9, gripY + 9);
  ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(gripX, gripY, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 9, gripY + 9, 6, 0, Math.PI * 2); ctx.fill();

  // Rod: a tapered curve from grip to tip, bending under load.
  const raise = pose === 'celebrate' ? -46 : pose === 'cast' ? -26 : 0;
  const tipX = gripX + 128 - bend * 52;
  const tipY = gripY - 104 + raise + bend * 74;
  const midX = gripX + 74 - bend * 16;
  const midY = gripY - 66 + raise * 0.6 + bend * 30;
  ctx.strokeStyle = '#4a3423';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(gripX - 16, gripY + 13);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#6d4c2f';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(midX, midY);
  ctx.quadraticCurveTo((midX + tipX) / 2, (midY + tipY) / 2, tipX, tipY);
  ctx.stroke();
  // Reel under the grip.
  ctx.fillStyle = '#c9a63a';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 15, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d1f';
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 15, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return { x: tipX, y: tipY, gripX, gripY };
}
