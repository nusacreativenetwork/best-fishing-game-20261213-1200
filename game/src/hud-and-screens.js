// Interface that stays out of the water: a top HUD counting the day's
// catch, weight and coins; a tension meter you can read at a glance;
// and the title, catch card, log book, tackle shop and day summary.

import { roundRect } from './pier-and-angler.js';
import { drawFish, drawSilhouette } from './fish-art.js';
import { SPECIES, speciesById, rarityStars } from './species-table.js';
import { RODS, REELS, BAITS, currentRod, currentReel, currentBait } from './tackle-shop.js';
import { dayTotals } from './catch-log.js';
import { tensionZone } from './fight-and-tension.js';
import { CASTS_PER_DAY } from './spots-and-times.js';

const INK = '#10222e';
const PAPER = 'rgba(248,243,230,0.96)';
const DARK_PILL = 'rgba(13,34,48,0.78)';

function pill(ctx, x, y, w, h, fill = DARK_PILL) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.shadowColor = 'rgba(4,20,32,0.45)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#b5542f';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#b5542f';
    roundRect(ctx, x, y, w, 52, 18);
    ctx.fill();
    ctx.fillRect(x, y + 34, w, 18);
    ctx.fillStyle = '#fff6e8';
    ctx.font = '800 27px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, x + w / 2, y + 37);
    ctx.textAlign = 'left';
  }
}

export function drawTopHud(ctx, G) {
  const totals = dayTotals(G.log);
  // Spot + depth, top-left.
  pill(ctx, 16, 14, 308, 56);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '800 23px system-ui, sans-serif';
  ctx.fillText(G.spot.name, 38, 41);
  ctx.fillStyle = '#cfe6ef';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(`depth ${G.spot.depthM} m · keys 1–4 move`, 38, 62);

  // Clock + phase + casts left, top-centre.
  pill(ctx, 452, 14, 376, 56);
  drawClockArc(ctx, 492, 42, G);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 23px system-ui, sans-serif';
  ctx.fillText(`${G.phase.name} ${G.phase.clock}`, 528, 41);
  ctx.fillStyle = '#cfe6ef';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(`Day ${G.day} · cast ${Math.min(G.castsMade + 1, CASTS_PER_DAY)} of ${CASTS_PER_DAY}`, 528, 62);

  // The catch, counted — always visible.
  pill(ctx, 872, 14, 392, 56, 'rgba(90,52,18,0.85)');
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(`${totals.count} fish · ${totals.kg.toFixed(1)} kg`, 896, 42);
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText(`🪙 ${G.wallet.coins} coins`, 896, 63);
  ctx.fillStyle = '#f7d9ae';
  ctx.font = '600 15px system-ui, sans-serif';
  const creel = totals.creelValue > 0 ? `creel worth ${totals.creelValue}` : 'creel empty';
  ctx.fillText(creel, 1062, 63);
}

function drawClockArc(ctx, cx, cy, G) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy + 8, 19, Math.PI, 0);
  ctx.stroke();
  const t = G.castsMade / CASTS_PER_DAY;
  const a = Math.PI + t * Math.PI;
  const isNight = G.phase.id === 'night';
  ctx.fillStyle = isNight ? '#e8ecf5' : '#ffb35c';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(a) * 19, cy + 8 + Math.sin(a) * 19, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGearPill(ctx, G) {
  const bait = currentBait(G.tackle);
  const stock = bait.id === 'worm' ? '∞' : `×${G.tackle.baitStock[bait.id] || 0}`;
  pill(ctx, 864, 600, 400, 40);
  ctx.fillStyle = '#eaf4f8';
  ctx.font = '700 15.5px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${currentRod(G.tackle).name} · ${currentReel(G.tackle).name} · ${bait.name} ${stock}`, 1246, 626);
  ctx.textAlign = 'left';
}

export function drawHintBar(ctx, G) {
  if (!G.hint) return;
  ctx.font = '700 19px system-ui, sans-serif';
  const w = ctx.measureText(G.hint).width + 52;
  pill(ctx, (1280 - w) / 2, 664, w, 42, 'rgba(13,34,48,0.82)');
  ctx.fillStyle = '#fff6e8';
  ctx.textAlign = 'center';
  ctx.fillText(G.hint, 640, 692);
  ctx.textAlign = 'left';
}

export function drawMessage(ctx, G) {
  if (!G.message || G.messageT <= 0) return;
  const alpha = Math.min(1, G.messageT / 0.5);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '800 30px system-ui, sans-serif';
  const w = ctx.measureText(G.message).width + 64;
  pill(ctx, (1280 - w) / 2, 88, w, 54, 'rgba(90,52,18,0.88)');
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'center';
  ctx.fillText(G.message, 640, 124);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawChargeMeter(ctx, power, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = DARK_PILL;
  roundRect(ctx, -86, -20, 172, 44, 12);
  ctx.fill();
  ctx.fillStyle = '#cfe6ef';
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAST POWER', 0, -4);
  const grad = ctx.createLinearGradient(-74, 0, 74, 0);
  grad.addColorStop(0, '#57b26a');
  grad.addColorStop(0.65, '#f2c14e');
  grad.addColorStop(1, '#e05e4e');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, -74, 4, 148, 13, 6);
  ctx.fill();
  ctx.fillStyle = grad;
  if (power > 0.01) {
    roundRect(ctx, -74, 4, 148 * power, 13, 6);
    ctx.fill();
  }
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawTensionMeter(ctx, G) {
  const fight = G.fight;
  if (!fight) return;
  const x = 336, y = 566, w = 524, h = 92;
  ctx.fillStyle = 'rgba(10,28,42,0.86)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const zone = tensionZone(fight.tension);
  const call = G.fightCall || '';
  ctx.fillStyle = zone === 'danger' ? '#ff8a7a' : zone === 'amber' ? '#ffd166' : '#bfe8c9';
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.fillText(`LINE TENSION ${Math.round(fight.tension)}%`, x + 20, y + 29);
  if (call) {
    ctx.textAlign = 'right';
    ctx.fillStyle = call.includes('SURGE') ? '#ff8a7a' : '#ffe9b8';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(call, x + w - 20, y + 29);
    ctx.textAlign = 'left';
  }

  // Tension bar with green / amber / red zones.
  const bx = x + 20, by = y + 40, bw = w - 40, bh = 20;
  const zones = [[0, 0.62, '#3f9e5f'], [0.62, 0.86, '#e8a33d'], [0.86, 1, '#d64541']];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(bx + bw * a, by, bw * (b - a), bh);
    ctx.globalAlpha = 1;
  }
  const fillGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  fillGrad.addColorStop(0, '#57d977');
  fillGrad.addColorStop(0.62, '#ffd166');
  fillGrad.addColorStop(0.86, '#ff7a5c');
  fillGrad.addColorStop(1, '#e63946');
  ctx.fillStyle = fillGrad;
  roundRect(ctx, bx, by, Math.max(10, bw * fight.tension / 100), bh, 7);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  const mx = bx + bw * fight.tension / 100;
  ctx.beginPath();
  ctx.moveTo(mx, by - 4); ctx.lineTo(mx, by + bh + 4);
  ctx.stroke();

  // Distance to pier + fish stamina.
  ctx.fillStyle = '#cfe6ef';
  ctx.font = '700 15.5px system-ui, sans-serif';
  ctx.fillText(`${fight.distanceM.toFixed(1)} m from pier`, bx, y + 82);
  ctx.fillText('fish stamina', bx + 230, y + 82);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, bx + 332, y + 71, 164, 11, 5);
  ctx.fill();
  ctx.fillStyle = fight.stamina > 30 ? '#6fd3e7' : '#ffd166';
  roundRect(ctx, bx + 332, y + 71, Math.max(6, 164 * fight.stamina / 100), 11, 5);
  ctx.fill();
}

export function drawTitle(ctx, G) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(6,24,40,0.65)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#fff6e8';
  ctx.font = '900 92px Georgia, serif';
  ctx.fillText('TIDEWRIGHT', 640, 168);
  ctx.font = 'italic 700 31px Georgia, serif';
  ctx.fillStyle = '#ffe0ae';
  ctx.fillText('— One Pier, Four Waters —', 640, 212);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  const x = 340, y = 392, w = 600, h = 238;
  ctx.fillStyle = 'rgba(10,30,46,0.82)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText('Read the bobber. Respect the surge. Fill the creel.', 640, y + 38);
  ctx.fillStyle = '#eaf4f8';
  ctx.font = '600 18px system-ui, sans-serif';
  const lines = [
    'HOLD Space / mouse — charge the cast, release to throw',
    'Nibbles lie (tap… tap…) — strike only on the plunge!',
    'HOLD to reel · RELEASE to ease · respect the SURGE',
    '1–4 spots · Q bait · L log · B shop · P pause · M mute',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, y + 78 + i * 32));
  const pulse = 0.72 + Math.sin(G.time * 3.2) * 0.28;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText('▶  PRESS ENTER OR CLICK TO FISH  ◀', 640, y + h - 22);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawCatchCard(ctx, G, x, y, w = 520) {
  const { entry, isNewSpecies, isBest } = G.lastCatch;
  const sp = speciesById(entry.speciesId);
  const h = 372;
  panel(ctx, x, y, w, h, isNewSpecies ? '✦ NEW SPECIES! ✦' : 'CAUGHT!');
  // Water tank behind the fish.
  const tank = ctx.createLinearGradient(0, y + 66, 0, y + 216);
  tank.addColorStop(0, G.spot.water[0]);
  tank.addColorStop(1, G.spot.water[2]);
  ctx.fillStyle = tank;
  roundRect(ctx, x + 24, y + 68, w - 48, 148, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let px = 0; px <= w - 48; px += 14) {
    const py = y + 82 + Math.sin(px * 0.05 + G.time * 3) * 3;
    if (px === 0) ctx.moveTo(x + 24 + px, py); else ctx.lineTo(x + 24 + px, py);
  }
  ctx.stroke();
  const fishSize = Math.min(w - 150, 190 + entry.kg * 14);
  drawFish(ctx, sp, x + w / 2, y + 146, fishSize, { flop: G.time * 5 });

  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 36px Georgia, serif';
  ctx.fillText(sp.name, x + w / 2, y + 262);
  ctx.fillStyle = '#c9862b';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(rarityStars(sp.rarity), x + w / 2, y + 292);
  ctx.fillStyle = INK;
  ctx.font = '800 25px system-ui, sans-serif';
  ctx.fillText(`${entry.kg.toFixed(2)} kg · ${entry.lengthCm} cm · 🪙 ${entry.value} coins`, x + w / 2, y + 326);
  ctx.fillStyle = '#5d6d7e';
  ctx.font = 'italic 600 17px Georgia, serif';
  ctx.fillText(isBest && !isNewSpecies ? 'A personal best! ' + sp.note : sp.note, x + w / 2, y + 352);
  ctx.textAlign = 'left';
  return h;
}

export function drawLogPanel(ctx, G, x, y, w = 560, h = 520) {
  panel(ctx, x, y, w, h, `📖 CATCH LOG — DAY ${G.day}`);
  const totals = dayTotals(G.log);
  ctx.fillStyle = INK;
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(`Today: ${totals.count} fish · ${totals.kg.toFixed(2)} kg · ${totals.speciesCount} species`, x + 26, y + 88);
  ctx.fillStyle = '#8a5a18';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(`Day's worth: 🪙 ${totals.dayWorth}  (creel ${totals.creelValue} + sold ${totals.soldCoins})`, x + 26, y + 120);

  // Recent catches list.
  ctx.font = '600 18px system-ui, sans-serif';
  const recent = [...G.log.catches].slice(-6).reverse();
  if (recent.length === 0) {
    ctx.fillStyle = '#5d6d7e';
    ctx.fillText('No catches yet — the water is waiting.', x + 26, y + 156);
  }
  recent.forEach((c, i) => {
    const sp = speciesById(c.speciesId);
    const rowY = y + 156 + i * 34;
    drawFish(ctx, sp, x + 56, rowY - 6, 54, {});
    ctx.fillStyle = INK;
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(sp.name, x + 104, rowY);
    ctx.fillStyle = '#5d6d7e';
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillText(`${c.kg.toFixed(2)} kg · ${c.lengthCm} cm`, x + 300, rowY);
    ctx.fillStyle = '#8a5a18';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(c.sold ? `sold ${c.value}` : `🪙 ${c.value}`, x + w - 104, rowY);
  });

  // Species book: silhouettes until caught.
  const bookY = y + h - 128;
  ctx.fillStyle = INK;
  ctx.font = '800 18px system-ui, sans-serif';
  const known = SPECIES.filter((s) => G.book[s.id]).length;
  ctx.fillText(`Species book: ${known} of ${SPECIES.length} discovered`, x + 26, bookY);
  SPECIES.forEach((sp, i) => {
    const cx = x + 52 + (i % 6) * ((w - 80) / 6);
    const cy = bookY + 34 + Math.floor(i / 6) * 52;
    if (G.book[sp.id]) {
      drawFish(ctx, sp, cx, cy, 66, {});
      ctx.fillStyle = '#5d6d7e';
      ctx.font = '700 12.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`best ${G.book[sp.id].bestKg.toFixed(1)}kg`, cx, cy + 26);
      ctx.textAlign = 'left';
    } else {
      drawSilhouette(ctx, sp, cx, cy, 66);
      ctx.fillStyle = '#8a97a3';
      ctx.font = '700 12.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('???', cx, cy + 26);
      ctx.textAlign = 'left';
    }
  });
}

export function drawShopPanel(ctx, G, x, y, w = 700, h = 548) {
  panel(ctx, x, y, w, h, 'TACKLE SHOP');
  const totals = dayTotals(G.log);
  ctx.fillStyle = INK;
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(`🪙 ${G.wallet.coins} coins`, x + 28, y + 90);
  ctx.fillStyle = '#8a5a18';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(`Creel: ${totals.count} fish worth ${totals.creelValue} · day's worth ${totals.dayWorth}`, x + 210, y + 90);

  G.buttons = [];
  const row = (ry, title, owned, next, keyLabel, action) => {
    ctx.fillStyle = 'rgba(181,84,47,0.10)';
    roundRect(ctx, x + 24, ry, w - 48, 86, 14);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText(title, x + 44, ry + 30);
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillStyle = '#2e6b4f';
    ctx.fillText(`Owned: ${owned}`, x + 44, ry + 56);
    ctx.fillStyle = '#5d6d7e';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText(next ? next.blurb : 'The finest there is.', x + 44, ry + 78);
    if (next) {
      const bx = x + w - 196, by = ry + 16, bw = 152, bh = 54;
      const afford = G.wallet.coins >= next.price;
      ctx.fillStyle = afford ? '#2e8b57' : '#9aa7b1';
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`[${keyLabel}] 🪙 ${next.price}`, bx + bw / 2, by + 34);
      ctx.textAlign = 'left';
      G.buttons.push({ x: bx, y: by, w: bw, h: bh, action });
      ctx.fillStyle = INK;
      ctx.font = '700 18px system-ui, sans-serif';
      ctx.fillText(`  →  ${next.name}`, x + 44 + ctx.measureText(`Owned: ${owned}`).width + 6, ry + 56);
    }
  };

  row(y + 112, 'ROD — cast distance & accuracy', currentRod(G.tackle).name, RODS[G.tackle.rodTier + 1], 'R', 'buy-rod');
  row(y + 210, 'REEL — tension forgiveness', currentReel(G.tackle).name, REELS[G.tackle.reelTier + 1], 'F', 'buy-reel');

  // Bait shelf.
  const by = y + 308;
  ctx.fillStyle = 'rgba(181,84,47,0.10)';
  roundRect(ctx, x + 24, by, w - 48, 118, 14);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('BAIT — who comes calling (Q to switch)', x + 44, by + 30);
  BAITS.forEach((bait, i) => {
    const bx = x + 44 + i * ((w - 88) / 3);
    const bw = (w - 88) / 3 - 14;
    const selected = G.tackle.baitId === bait.id;
    ctx.fillStyle = selected ? '#f2a65a' : '#ffffff';
    roundRect(ctx, bx, by + 44, bw, 60, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? '#b5542f' : '#c9d4dd';
    ctx.lineWidth = selected ? 3 : 1.6;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(bait.name, bx + 14, by + 68);
    ctx.font = '700 15.5px system-ui, sans-serif';
    ctx.fillStyle = '#5d6d7e';
    const stock = bait.id === 'worm' ? 'endless · free' : `stock ×${G.tackle.baitStock[bait.id] || 0} · pack 🪙${bait.price}`;
    ctx.fillText(stock, bx + 14, by + 92);
    if (bait.pack > 0) G.buttons.push({ x: bx, y: by + 44, w: bw, h: 60, action: `buy-bait-${bait.id}` });
  });

  // Sell button.
  const sy = y + h - 84;
  const canSell = totals.creelValue > 0;
  ctx.fillStyle = canSell ? '#c9862b' : '#9aa7b1';
  roundRect(ctx, x + 24, sy, w - 48, 58, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 23px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(canSell ? `[S] SELL THE CREEL — 🪙 ${totals.creelValue} coins` : 'CREEL EMPTY — catch something first', x + w / 2, sy + 38);
  ctx.textAlign = 'left';
  if (canSell) G.buttons.push({ x: x + 24, y: sy, w: w - 48, h: 58, action: 'sell' });
}

export function drawSummary(ctx, G) {
  const totals = dayTotals(G.log);
  const x = 340, y = 120, w = 600, h = 470;
  panel(ctx, x, y, w, h, `🌙 DAY ${G.day} — THE TIDE GOES OUT`);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 44px Georgia, serif';
  ctx.fillText(`${totals.count} fish · ${totals.kg.toFixed(1)} kg`, 640, y + 122);
  ctx.fillStyle = '#8a5a18';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText(`Day's worth 🪙 ${totals.dayWorth} coins`, 640, y + 168);
  ctx.fillStyle = INK;
  ctx.font = '700 21px system-ui, sans-serif';
  const lines = [
    `Species today: ${totals.speciesCount} · casts: ${G.log.casts}`,
    `Lost: ${G.log.lost} · escaped: ${G.log.escaped} · lines broken: ${G.log.broken}`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, y + 214 + i * 34));
  if (totals.best) {
    const sp = speciesById(totals.best.speciesId);
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(`Best fish: ${sp.name} — ${totals.best.kg.toFixed(2)} kg`, 640, y + 300);
    drawFish(ctx, sp, 640, y + 356, 210, { flop: G.time * 4 });
  }
  ctx.fillStyle = '#b5542f';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText('ENTER — a new dawn, a new day of fishing', 640, y + h - 30);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(6,22,36,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff6e8';
  ctx.font = '900 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('⏸ PAUSED', 640, 350);
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('P to resume · the fish will wait', 640, 392);
  ctx.textAlign = 'left';
}
