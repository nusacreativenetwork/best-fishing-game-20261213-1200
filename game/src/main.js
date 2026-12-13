// Tidewright — One Pier, Four Waters. A fishing game about reading the
// water: nibbles that lie, a plunge that tells the truth, surges you
// must ease through, and a creel that prices the day. This file wires
// the simulation modules together: state, input, the frame loop, and
// rendering order. All rules live in their own named modules.

import { makeRng, clamp } from './seeded-random.js';
import { SPOTS, PHASES, CASTS_PER_DAY, phaseForCast, spotById } from './spots-and-times.js';
import { pickSpecies, rollFish, speciesById } from './species-table.js';
import {
  createTackle, currentRod, currentReel, consumeBait, cycleBait,
  buyRod, buyReel, buyBait,
} from './tackle-shop.js';
import { createDayLog, createSpeciesBook, recordCatch, sellCreel, dayTotals } from './catch-log.js';
import { createFight, stepFight, readingPlayerReels } from './fight-and-tension.js';
import { createBite, stepBite, strikeBite, bobberDip } from './bite-reading.js';
import {
  WATER_Y, ROD_TIP, chargePower, launchCast, stepCast, bobberScreenX, stepRipples, castSpeed,
} from './cast-and-bobber.js';
import { createShadows, stepShadows, drawShadow } from './fish-shadows.js';
import { drawFish } from './fish-art.js';
import { drawSky, drawWater } from './water-and-sky.js';
import { drawPier, drawAngler, spotSignBoxes } from './pier-and-angler.js';
import {
  drawTopHud, drawGearPill, drawHintBar, drawMessage, drawChargeMeter,
  drawTensionMeter, drawTitle, drawCatchCard, drawLogPanel, drawShopPanel,
  drawSummary, drawPaused,
} from './hud-and-screens.js';
import { AudioSynth } from './audio-synth.js';
import { stageShot } from './shot-staging.js';

const W = 1280;
const H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotKind = params.get('shot');
const seedParam = params.get('seed');
const rng = makeRng(seedParam !== null ? `tidewright-${seedParam}` : (Date.now() % 2147483647));
const audio = new AudioSynth();

const G = {
  mode: 'title', // title | aim | charging | flying | waiting | fight | caught | summary
  spot: SPOTS[0], phase: PHASES[0], day: 1, castsMade: 0,
  log: createDayLog(), book: createSpeciesBook(),
  wallet: { coins: 60 }, tackle: createTackle(),
  cast: null, bite: null, fight: null, species: null, fish: null,
  lastCatch: null, overlay: null, paused: false, buttons: [],
  aimAngle: -38, chargeStart: 0, chargePower: 0, reeling: false,
  message: '', messageT: 0, hint: '', fightCall: '', fightCallT: 0,
  shadows: createShadows(rng), particles: [], ripples: [],
  time: 0, shot: null, shotLayout: null, stagedFish: null,
  reelSoundT: 0, strainSoundT: 0, ambientRippleT: 1,
};

function saveProgress() {
  if (G.shot) return;
  try {
    localStorage.setItem('tidewright-save', JSON.stringify({
      coins: G.wallet.coins, tackle: G.tackle, book: G.book, day: G.day,
    }));
  } catch { /* private mode: fish on regardless */ }
}

function loadProgress() {
  if (G.shot) return;
  try {
    const raw = localStorage.getItem('tidewright-save');
    if (!raw) return;
    const save = JSON.parse(raw);
    if (typeof save.coins === 'number') G.wallet.coins = save.coins;
    if (save.tackle) G.tackle = { ...createTackle(), ...save.tackle };
    if (save.book) G.book = save.book;
    if (typeof save.day === 'number') G.day = save.day;
  } catch { /* a corrupt save should never sink the boat */ }
}

function say(message, seconds = 2.6) {
  G.message = message;
  G.messageT = seconds;
}

function setHintForMode() {
  G.hint = {
    title: '',
    aim: 'Aim with mouse / ↑↓ · HOLD Space to charge the cast · 1–4 spots · L log · B shop',
    charging: 'Release to cast — farther water, bigger fish!',
    flying: '…',
    waiting: 'Watch the bobber: nibbles lie — strike ONLY on the plunge!',
    fight: 'HOLD to reel · RELEASE to ease · never reel through a SURGE',
    caught: 'ENTER / click — keep fishing · L — log book · B — sell & shop',
    summary: '',
  }[G.mode] || '';
  if (G.overlay === 'shop') G.hint = 'R rod · F reel · S sell the creel · click bait to stock up · B close';
  if (G.overlay === 'log') G.hint = 'L / click — close the log book';
}

// ---------- flow ----------

function startDay() {
  G.log = createDayLog();
  G.castsMade = 0;
  G.phase = PHASES[0];
  G.cast = null; G.bite = null; G.fight = null; G.lastCatch = null;
  G.mode = 'aim';
  say(`🌅 Day ${G.day} — dawn on the ${G.spot.name}`, 3);
  setHintForMode();
  saveProgress();
}

function endDay() {
  const sold = sellCreel(G.log, G.wallet);
  G.mode = 'summary';
  if (sold > 0) say(`Creel sold for 🪙 ${sold}`, 3);
  setHintForMode();
  saveProgress();
}

// Return to aiming, or close the day when the casts run out.
function backToAim() {
  G.cast = null; G.bite = null; G.fight = null; G.reeling = false;
  G.fightCall = '';
  if (G.castsMade >= CASTS_PER_DAY) { endDay(); return; }
  G.phase = phaseForCast(G.castsMade);
  G.mode = 'aim';
  setHintForMode();
}

function beginCharge() {
  G.mode = 'charging';
  G.chargeStart = G.time;
  G.chargePower = 0;
  setHintForMode();
}

function releaseCast() {
  const baitId = consumeBait(G.tackle);
  G.castBait = baitId;
  G.cast = launchCast({ power: G.chargePower, angleDeg: G.aimAngle, rod: currentRod(G.tackle), rng });
  G.castsMade += 1;
  G.log.casts += 1;
  G.phase = phaseForCast(G.castsMade - 1);
  G.mode = 'flying';
  audio.castWhoosh();
  setHintForMode();
  saveProgress();
}

function onSplash() {
  const distanceM = G.cast.distanceM;
  G.species = pickSpecies(rng, {
    spotId: G.spot.id, phaseId: G.phase.id, baitId: G.castBait, castDistanceM: distanceM,
  });
  G.fish = rollFish(rng, G.species);
  G.bite = createBite(rng, G.species);
  G.mode = 'waiting';
  audio.splash(false);
  spawnSplash(G.cast.x, WATER_Y, 16, 0.7);
  say(`Cast ${distanceM.toFixed(0)} m into the ${G.spot.name}…`, 1.8);
  setHintForMode();
}

function strike() {
  const result = strikeBite(G.bite);
  if (result === 'hooked') {
    G.fight = createFight({
      species: G.species, fish: G.fish,
      castDistanceM: G.cast.distanceM, reel: currentReel(G.tackle),
    });
    G.mode = 'fight';
    G.fightCall = 'HOOKED! Hold to reel';
    G.fightCallT = 1.6;
    audio.hookSet();
    audio.splash(true);
    spawnSplash(G.cast.x, WATER_Y, 30, 1.2);
    setHintForMode();
  } else if (result === 'scared') {
    G.log.lost += 1;
    say('Too eager! That was only a nibble — fish scared off.', 3);
    audio.escape();
    backToAim();
  } else {
    say('Reeled in early. Patience…', 2);
    backToAim();
  }
}

function onFightOutcome(outcome) {
  if (outcome === 'caught') {
    G.lastCatch = recordCatch(G.log, G.book, G.fish, { spotId: G.spot.id, phaseId: G.phase.id });
    G.mode = 'caught';
    G.fight = null;
    audio.catchFanfare(G.species.rarity);
    spawnSplash(360, WATER_Y, 42, 1.5);
    saveProgress();
    setHintForMode();
  } else if (outcome === 'broken') {
    G.log.broken += 1;
    say('💥 SNAP! The line broke — ease off through surges.', 3.4);
    audio.lineBreak();
    backToAim();
  } else if (outcome === 'escaped') {
    G.log.escaped += 1;
    say('Slack line… the hook slipped free.', 3.2);
    audio.escape();
    backToAim();
  }
}

function shopAction(action) {
  let result = null;
  if (action === 'buy-rod') result = buyRod(G.wallet, G.tackle);
  else if (action === 'buy-reel') result = buyReel(G.wallet, G.tackle);
  else if (action.startsWith('buy-bait-')) result = buyBait(G.wallet, G.tackle, action.slice(9));
  else if (action === 'sell') {
    const earned = sellCreel(G.log, G.wallet);
    result = { ok: earned > 0, message: earned > 0 ? `Sold! 🪙 ${earned} coins in the purse.` : 'The creel is empty.' };
  }
  if (result) {
    say(result.message, 2.8);
    if (result.ok) audio.coin(); else audio.uiClick();
    saveProgress();
  }
}

// ---------- input ----------

function press(x, y) {
  audio.ensureStarted();
  if (G.paused) return;
  if (G.overlay === 'shop') {
    const hit = G.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit) shopAction(hit.action);
    return;
  }
  if (G.overlay === 'log') { G.overlay = null; setHintForMode(); return; }
  if (G.mode === 'title') { startDay(); return; }
  if (G.mode === 'summary') { G.day += 1; startDay(); return; }
  if (G.mode === 'caught') { backToAim(); return; }
  if (G.mode === 'aim') {
    const sign = spotSignBoxes().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (sign) { moveToSpot(sign.spotId); return; }
    beginCharge();
    return;
  }
  if (G.mode === 'waiting') { strike(); return; }
  if (G.mode === 'fight') G.reeling = true;
}

function release() {
  if (G.mode === 'charging') releaseCast();
  G.reeling = false;
}

function moveToSpot(spotId) {
  if (G.spot.id === spotId) return;
  G.spot = spotById(spotId);
  G.shadows = createShadows(rng);
  say(`${G.spot.name} — ${G.spot.blurb}`, 3);
  audio.uiClick();
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.touches ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches ? event.touches[0].clientY : event.clientY;
  return {
    x: (clientX - rect.left) / rect.width * W,
    y: (clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener('mousedown', (e) => { const p = canvasPos(e); press(p.x, p.y); });
window.addEventListener('mouseup', release);
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); const p = canvasPos(e); press(p.x, p.y); }, { passive: false });
window.addEventListener('touchend', release);
canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  if (p.x > ROD_TIP.x + 40) {
    const deg = Math.atan2(ROD_TIP.y - p.y, p.x - ROD_TIP.x) * 180 / Math.PI;
    G.aimAngle = clamp(-deg, -60, -16);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  audio.ensureStarted();
  if (key === ' ') { e.preventDefault(); press(640, 360); }
  else if (key === 'enter') {
    if (G.mode === 'title') startDay();
    else if (G.mode === 'summary') { G.day += 1; startDay(); }
    else if (G.mode === 'caught') backToAim();
  } else if (key >= '1' && key <= '4') {
    if (G.mode === 'aim' || G.mode === 'title') moveToSpot(SPOTS[Number(key) - 1].id);
  } else if (key === 'q') {
    cycleBait(G.tackle);
    say(`Bait: ${G.tackle.baitId === 'worm' ? 'Garden Worm' : G.tackle.baitId}`, 1.6);
    audio.uiClick();
  } else if (key === 'l') {
    G.overlay = G.overlay === 'log' ? null : 'log';
    setHintForMode();
  } else if (key === 'b') {
    G.overlay = G.overlay === 'shop' ? null : 'shop';
    setHintForMode();
  } else if (key === 'escape') { G.overlay = null; setHintForMode(); }
  else if (key === 'p') G.paused = !G.paused;
  else if (key === 'm') say(audio.toggleMute() ? '🔇 Sound off' : '🔊 Sound on', 1.4);
  else if (key === 'arrowup') G.aimAngle = clamp(G.aimAngle - 2, -60, -16);
  else if (key === 'arrowdown') G.aimAngle = clamp(G.aimAngle + 2, -60, -16);
  else if (G.overlay === 'shop' && key === 'r') shopAction('buy-rod');
  else if (G.overlay === 'shop' && key === 'f') shopAction('buy-reel');
  else if (G.overlay === 'shop' && key === 's') shopAction('sell');
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ') release();
});

// ---------- particles ----------

function spawnSplash(x, y, count, power) {
  for (let i = 0; i < count; i++) {
    G.particles.push({
      x: x + rng.range(-8, 8), y,
      vx: rng.range(-70, 70) * power, vy: rng.range(-260, -70) * power,
      life: rng.range(0.35, 0.8), r: rng.range(1.6, 4.2),
    });
  }
  G.ripples.push({ x, r: 8, alpha: 0.85 }, { x, r: 2, alpha: 0.6 });
}

function stepParticles(dt) {
  for (const p of G.particles) {
    p.vy += 720 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  G.particles = G.particles.filter((p) => p.life > 0 && p.y < WATER_Y + 26);
  G.ripples = stepRipples(G.ripples, dt);
  if (G.cast) G.cast.ripples = stepRipples(G.cast.ripples, dt);
}

// ---------- simulation ----------

function update(dt) {
  G.time += dt;
  if (G.messageT > 0) G.messageT -= dt;
  if (G.fightCallT > 0) {
    G.fightCallT -= dt;
    if (G.fightCallT <= 0 && G.mode === 'fight' && G.fight?.phase !== 'surge' && G.fight?.phase !== 'telegraph') {
      G.fightCall = G.fight && G.fight.tension > 80 ? '⚠ EASE OFF!' : '';
    }
  }
  stepParticles(dt);

  const shadowMode = G.mode === 'waiting' ? 'approach'
    : G.mode === 'fight' ? 'fight' : 'cruise';
  const focusX = G.mode === 'fight' && G.fight ? bobberScreenX(G.fight.distanceM)
    : G.cast ? G.cast.x : 800;
  stepShadows(G.shadows, dt, shadowMode, focusX, G.time);

  if (G.overlay || G.paused) return;

  if (G.mode === 'charging') {
    G.chargePower = chargePower(G.time - G.chargeStart);
  } else if (G.mode === 'flying' && G.cast) {
    if (stepCast(G.cast, dt) === 'splash') onSplash();
  } else if (G.mode === 'waiting' && G.bite) {
    for (const event of stepBite(G.bite, dt)) {
      if (event === 'nibble') {
        audio.nibbleTap();
        G.ripples.push({ x: G.cast.x, r: 5, alpha: 0.7 });
      } else if (event === 'bite') {
        audio.biteAlarm();
        spawnSplash(G.cast.x, WATER_Y, 26, 1.1);
      } else if (event === 'missed') {
        G.log.lost += 1;
        say('Too slow — it spat the hook and left.', 3);
        audio.escape();
        backToAim();
      }
    }
  } else if (G.mode === 'fight' && G.fight) {
    const events = stepFight(G.fight, G.reeling, dt, rng);
    for (const event of events) {
      if (event === 'telegraph') {
        G.fightCall = '⚠ SURGE COMING!';
        G.fightCallT = 1.4;
        audio.surgeWarning();
      } else if (event === 'surge') {
        G.fightCall = 'SURGE! RELEASE!';
        G.fightCallT = 1.4;
        spawnSplash(bobberScreenX(G.fight.distanceM), WATER_Y, 30, 1.25);
        audio.splash(true);
      } else if (event === 'tired') {
        G.fightCall = 'It is tiring — reel it in!';
        G.fightCallT = 1.8;
      } else if (['caught', 'broken', 'escaped'].includes(event)) {
        onFightOutcome(event);
      }
    }
    if (G.mode === 'fight' && G.fight) {
      if (G.reeling) {
        G.reelSoundT -= dt;
        if (G.reelSoundT <= 0) { audio.reelClick(); G.reelSoundT = 0.09; }
      }
      if (G.fight.tension > 68) {
        G.strainSoundT -= dt;
        if (G.strainSoundT <= 0) { audio.lineStrain(G.fight.tension); G.strainSoundT = 0.22; }
        if (G.fight.tension > 84) G.fightCall = '⚠ LINE ABOUT TO BREAK — RELEASE!';
      }
      if (G.fight.tension < 12) G.fightCall = '⚠ SLACK LINE — reel!';
    }
  }

  // Idle surface life.
  G.ambientRippleT -= dt;
  if (G.ambientRippleT <= 0) {
    G.ambientRippleT = rng.range(0.7, 1.8);
    G.ripples.push({ x: rng.range(420, 1200), r: 4, alpha: 0.4 });
  }
}

// ---------- rendering ----------

function drawLineAndBobber(rodTip) {
  const inWater = G.cast && G.cast.splashed && (G.mode === 'waiting' || G.mode === 'title');
  const flying = G.cast && !G.cast.splashed && G.mode === 'flying';
  if (flying) {
    drawFishingLine(rodTip, { x: G.cast.x, y: G.cast.y }, 26, 'rgba(255,255,255,0.85)');
    drawBobber(G.cast.x, G.cast.y, 0);
    return;
  }
  if (inWater) {
    const dip = bobberDip(G.bite, G.time);
    const bobY = WATER_Y - 4 + Math.sin(G.time * 2.6) * 2.4 + dip * 17;
    drawFishingLine(rodTip, { x: G.cast.x, y: bobY }, 46 - dip * 30, 'rgba(255,255,255,0.8)');
    drawBobber(G.cast.x, bobY, dip);
    if (G.bite?.state === 'biting') drawBiteMark(G.cast.x, bobY - 66, '!', '#e63946', 64);
    else if (G.bite?.state === 'nibbling') drawBiteMark(G.cast.x, bobY - 52, 'tap… tap…', '#ffd166', 24);
    return;
  }
  if (G.mode === 'fight' && G.fight) drawFightScene(rodTip);
  if (G.mode === 'aim' || G.mode === 'charging') {
    // Line hanging from the tip, bobber dangling, aim arc preview.
    const hang = { x: rodTip.x + 6 + Math.sin(G.time * 1.7) * 4, y: rodTip.y + 74 };
    drawFishingLine(rodTip, hang, 4, 'rgba(255,255,255,0.75)');
    drawBobber(hang.x, hang.y, 0);
    if (G.mode === 'charging') drawAimArc(rodTip);
  }
}

function drawFishingLine(from, to, sag, color, width = 2.2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + sag, to.x, to.y);
  ctx.stroke();
}

function drawBobber(x, y, dip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(G.time * 3) * 0.14);
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(16,34,46,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a6d1f';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -22 - dip * 4); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(0, -24 - dip * 4, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBiteMark(x, y, text, color, size) {
  ctx.save();
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(10,28,42,0.85)';
  const bounce = text === '!' ? Math.abs(Math.sin(G.time * 10)) * 8 : 0;
  ctx.strokeText(text, x, y - bounce);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y - bounce);
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawAimArc(rodTip) {
  const rod = currentRod(G.tackle);
  const angle = G.aimAngle * Math.PI / 180;
  const speed = castSpeed(G.chargePower, rod);
  let x = ROD_TIP.x, y = ROD_TIP.y;
  let vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  for (let i = 0; i < 42; i++) {
    const dt = 0.055;
    vy += 780 * dt;
    x += vx * dt;
    y += vy * dt;
    if (y > WATER_Y) break;
    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(255,209,102,0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(Math.min(x, 1215), WATER_Y + 4, 30, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  void rodTip;
}

function fightFishPose() {
  if (G.stagedFish) return G.stagedFish;
  const fight = G.fight;
  const x = bobberScreenX(fight.distanceM);
  const size = clamp(105 + G.fish.kg * 8, 115, 250);
  if (fight.leapTimer > 0) {
    const p = 1 - fight.leapTimer / 0.55;
    return {
      x, y: WATER_Y - Math.sin(p * Math.PI) * 118,
      angle: -0.55 + p * 1.1, size,
    };
  }
  return { x, y: WATER_Y + 44 + Math.sin(G.time * 2.2) * 7, angle: Math.sin(G.time * 3) * 0.08, size };
}

function drawFightScene(rodTip) {
  const pose = fightFishPose();
  const tension = G.fight.tension;
  const lineColor = tension > 84 ? '#ff5a4e' : tension > 62 ? '#ffd166' : 'rgba(255,255,255,0.92)';
  const dx = -pose.size * 0.44;
  const mouth = { x: pose.x + dx * Math.cos(pose.angle), y: pose.y + dx * Math.sin(pose.angle) };
  drawFishingLine(rodTip, mouth, Math.max(2, (100 - tension) * 0.32), lineColor, tension > 62 ? 3.2 : 2.4);
  // The hooked fish, thrashing toward the pier.
  drawFish(ctx, G.species, pose.x, pose.y, pose.size, {
    flip: true, flop: G.time * 11, angle: pose.angle,
  });
  // Splash crown where it breaks the surface.
  if (pose.y < WATER_Y + 30) {
    ctx.strokeStyle = 'rgba(240,252,255,0.85)';
    ctx.lineWidth = 3;
    for (const r of [34, 58, 86]) {
      ctx.beginPath();
      ctx.ellipse(pose.x, WATER_Y + 6, r, r * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawParticlesAndRipples() {
  ctx.strokeStyle = 'rgba(235,250,255,0.7)';
  for (const r of [...G.ripples, ...(G.cast?.ripples || [])]) {
    ctx.globalAlpha = Math.max(0, r.alpha);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, WATER_Y + 5, r.r, r.r * 0.18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(240,252,255,0.92)';
  for (const p of G.particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function render() {
  drawSky(ctx, W, G.phase, G.time);
  drawWater(ctx, W, H, G.spot, G.phase, G.time);
  for (const s of G.shadows) drawShadow(ctx, s, G.time, s.curious ? 0.42 : 0.3);
  // A translucent depth wash submerges the shadows.
  const wash = ctx.createLinearGradient(0, WATER_Y, 0, H);
  wash.addColorStop(0, 'rgba(20,70,95,0.06)');
  wash.addColorStop(1, 'rgba(6,30,48,0.34)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  drawPier(ctx, W, H, G.phase, G.time, G.spot.id);
  const bend = G.mode === 'fight' && G.fight ? clamp(G.fight.tension / 100, 0.15, 1)
    : G.mode === 'charging' ? 0.25 + G.chargePower * 0.4
    : G.bite?.state === 'biting' ? 0.55 : 0.08;
  const pose = G.mode === 'fight' ? 'fight' : G.mode === 'caught' ? 'celebrate'
    : G.mode === 'charging' ? 'cast' : 'idle';
  const rodTip = drawAngler(ctx, bend, pose, G.time);
  drawLineAndBobber(rodTip);
  drawParticlesAndRipples();

  if (G.mode === 'charging') drawChargeMeter(ctx, G.chargePower, 300, 128);
  if (G.mode === 'fight') drawTensionMeter(ctx, G);

  drawTopHud(ctx, G);
  if (!G.overlay && !['title', 'summary', 'caught'].includes(G.mode)) drawGearPill(ctx, G);
  drawMessage(ctx, G);

  if (G.mode === 'title') drawTitle(ctx, G);
  if (G.mode === 'summary') drawSummary(ctx, G);
  if (G.mode === 'caught' && G.lastCatch) {
    if (G.shotLayout === 'catch-log') {
      drawCatchCard(ctx, G, 44, 150, 500);
      drawLogPanel(ctx, G, 580, 104, 656, 536);
    } else {
      drawCatchCard(ctx, G, 380, 150, 520);
    }
  }
  if (G.overlay === 'log' && G.shotLayout !== 'catch-log') drawLogPanel(ctx, G, 360, 92, 560, 536);
  if (G.overlay === 'shop') drawShopPanel(ctx, G, 290, 86, 700, 548);
  if (G.paused) drawPaused(ctx);
  drawHintBar(ctx, G);
}

// ---------- automated play-through ----------

function runAutotest() {
  const testRng = makeRng('autotest-tidewright');
  const results = { casts: 0, hooked: 0, caught: 0, broken: 0, escaped: 0, missed: 0, coins: 0 };
  const log = createDayLog();
  const book = createSpeciesBook();
  const wallet = { coins: 60 };
  const tackle = createTackle();
  for (let cast = 0; cast < CASTS_PER_DAY; cast++) {
    const spot = SPOTS[cast % SPOTS.length];
    const phase = phaseForCast(cast);
    const species = pickSpecies(testRng, {
      spotId: spot.id, phaseId: phase.id, baitId: tackle.baitId, castDistanceM: 34,
    });
    const fish = rollFish(testRng, species);
    const bite = createBite(testRng, species);
    results.casts += 1;
    let guard = 0;
    while (bite.state !== 'biting' && guard++ < 2000) stepBite(bite, 1 / 60);
    if (strikeBite(bite) !== 'hooked') { results.missed += 1; continue; }
    results.hooked += 1;
    const fight = createFight({ species, fish, castDistanceM: 34, reel: currentReel(tackle) });
    guard = 0;
    while (!fight.outcome && guard++ < 60 * 120) {
      stepFight(fight, readingPlayerReels(fight), 1 / 60, testRng);
    }
    if (fight.outcome === 'caught') {
      results.caught += 1;
      recordCatch(log, book, fish, { spotId: spot.id, phaseId: phase.id });
    } else if (fight.outcome === 'broken') results.broken += 1;
    else results.escaped += 1;
  }
  results.coins = sellCreel(log, wallet);
  results.totals = dayTotals(log);
  results.pass = results.casts === CASTS_PER_DAY && results.hooked === CASTS_PER_DAY
    && results.caught >= 8 && results.coins > 0;
  const el = document.getElementById('status');
  if (el) el.textContent = JSON.stringify(results);
  document.title = `AUTOTEST ${results.pass ? 'PASS' : 'FAIL'} ${JSON.stringify(results)}`;
  return results;
}

// ---------- boot ----------

loadProgress();
if (shotKind) stageShot(G, shotKind, rng);
else if (params.get('autotest') === '1') runAutotest();
setHintForMode();
if (G.shot) setHintForMode();
window.__tidewright = { G, runAutotest };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.shot && !G.paused) update(dt);
  else if (G.shot) { /* staged scenes hold still for the camera */ }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
