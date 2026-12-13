// The fight: hold to reel, release to ease. Tension is the whole game —
// reel through a surge and the line sings toward breaking; go slack too
// long and the hook slips. Surges are telegraphed so the fight is read,
// not mashed. Pure simulation: no canvas, fully testable.

import { clamp } from './seeded-random.js';

export function createFight({ species, fish, castDistanceM, reel }) {
  const strength = species.strength * (0.8 + Math.min(1.3, (fish.kg / species.kg[1]) * 1.3));
  return {
    speciesId: species.id, strength,
    distanceM: Math.max(9, castDistanceM),
    startDistanceM: Math.max(9, castDistanceM),
    tension: 34, stamina: 100, slackSeconds: 0,
    phase: 'steady', // steady | telegraph | surge | tired
    phaseTimer: 2.2, surgeCount: 0, elapsed: 0,
    reelStrain: reel.strain, reelDrag: reel.drag,
    outcome: null, // caught | broken | escaped
    leapTimer: 0,
  };
}

// Advance the fight. `reeling` is the player's held input this tick.
// Returns event strings for sound and on-screen calls: 'telegraph',
// 'surge', 'tired', 'leap', 'caught', 'broken', 'escaped'.
export function stepFight(fight, reeling, dt, rng) {
  const events = [];
  if (fight.outcome) return events;
  fight.elapsed += dt;
  fight.phaseTimer -= dt;

  // --- the fish's rhythm: steady pulls, warned surges, then tired ---
  if (fight.phase === 'steady' && fight.phaseTimer <= 0 && fight.stamina > 18) {
    fight.phase = 'telegraph';
    // Strong fish give you less warning.
    fight.phaseTimer = Math.max(0.45, 0.82 - fight.strength * 0.11);
    events.push('telegraph');
  } else if (fight.phase === 'telegraph' && fight.phaseTimer <= 0) {
    fight.phase = 'surge';
    fight.surgePower = rng.range(0.85, 1.25);
    fight.phaseTimer = 0.9 + fight.strength * 0.45;
    fight.surgeCount += 1;
    fight.leapTimer = 0.55;
    events.push('surge', 'leap');
  } else if (fight.phase === 'surge' && fight.phaseTimer <= 0) {
    fight.phase = fight.stamina <= 22 ? 'tired' : 'steady';
    fight.phaseTimer = rng.range(1.6, 3.2) / Math.max(0.5, fight.strength);
    if (fight.phase === 'tired') events.push('tired');
  } else if (fight.phase === 'steady' && fight.stamina <= 22) {
    fight.phase = 'tired';
    events.push('tired');
  }
  if (fight.leapTimer > 0) fight.leapTimer -= dt;

  const surging = fight.phase === 'surge';
  const tired = fight.phase === 'tired';

  // --- tension: reeling loads the line, easing sheds it ---
  const loadRate = (16 + fight.strength * 19
    + (surging ? 40 * fight.strength * (fight.surgePower || 1) : 0)) * fight.reelStrain;
  if (reeling) fight.tension += loadRate * dt;
  else fight.tension -= (surging ? 14 : 25) * dt;
  // A running fish loads the line even while you ease off — big fish
  // must be given a low-tension line *before* the surge arrives.
  if (surging && !reeling) fight.tension += 8 * fight.strength * (fight.surgePower || 1) * dt;
  fight.tension = clamp(fight.tension, 0, 100);
  // A running fish keeps the line taut — slack is a steady-state danger.
  if (surging) fight.tension = Math.max(fight.tension, 18);

  // --- distance: gain line in the sweet zone, lose it in a surge ---
  const sweet = fight.tension > 18 && fight.tension < 86;
  if (reeling && sweet) {
    const gain = (2.1 + (100 - fight.stamina) / 26) * fight.reelDrag * (tired ? 1.5 : 1)
      / (0.72 + fight.strength * 0.34);
    fight.distanceM -= gain * dt;
  }
  if (surging) fight.distanceM += (reeling ? 1.15 : 0.55) * fight.strength * dt;
  else if (!reeling && !tired) fight.distanceM += 0.22 * fight.strength * dt;
  fight.distanceM = clamp(fight.distanceM, 0, fight.startDistanceM + 14);

  // --- stamina drains when the fish works against a loaded line ---
  const drain = (surging ? 7.5 : 3.2) * (reeling && sweet ? 1.35 : 0.8) / (0.6 + fight.strength * 0.45);
  fight.stamina = clamp(fight.stamina - drain * dt, 0, 100);

  // --- slack: a loose line lets the hook fall out ---
  if (fight.tension < 14) fight.slackSeconds += dt;
  else fight.slackSeconds = Math.max(0, fight.slackSeconds - dt * 1.6);

  // --- endings ---
  if (fight.tension >= 100) { fight.outcome = 'broken'; events.push('broken'); }
  else if (fight.slackSeconds > 2.0) { fight.outcome = 'escaped'; events.push('escaped'); }
  else if (fight.distanceM <= 2.4) { fight.outcome = 'caught'; events.push('caught'); }
  return events;
}

export function tensionZone(tension) {
  if (tension >= 86) return 'danger';
  if (tension >= 62) return 'amber';
  if (tension <= 12) return 'slack';
  return 'green';
}

// A sensible reading player, used by the automated play-through: reel in
// the green, ease through surges and whenever the line nears breaking.
export function readingPlayerReels(fight) {
  if (fight.phase === 'surge') return fight.tension < 12 && fight.strength < 1.2;
  if (fight.phase === 'telegraph') return fight.tension < 42;
  return fight.tension < 68;
}
