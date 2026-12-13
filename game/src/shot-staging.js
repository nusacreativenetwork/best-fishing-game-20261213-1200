// Staging real game states for screenshots: each preset drives the actual
// simulation objects (a live fight, a real catch log, the real shop) into
// a representative moment, deterministically, from a seed. Nothing here
// draws anything the game itself could not produce in play.

import { SPOTS, PHASES } from './spots-and-times.js';
import { speciesById } from './species-table.js';
import { recordCatch } from './catch-log.js';
import { createFight } from './fight-and-tension.js';
import { createBite } from './bite-reading.js';
import { currentReel } from './tackle-shop.js';
import { WATER_Y } from './cast-and-bobber.js';

function seedLog(G, rows) {
  for (const [speciesId, kg, lengthCm, value, spotId, phaseId] of rows) {
    recordCatch(G.log, G.book, { speciesId, kg, lengthCm, value }, { spotId, phaseId });
  }
  G.log.casts = rows.length + 3;
}

export function stageShot(G, kind, rng) {
  G.shot = kind;
  G.time = 12.34;
  if (kind === 'cover') stageCover(G, rng);
  else if (kind === 'title') stageTitle(G, rng);
  else if (kind === 'catch') stageCatch(G, rng);
  else if (kind === 'shop') stageShop(G, rng);
  return G;
}

// Mid-fight at dusk in the deep channel: a storm marlin leaping on a taut
// line, tension in the amber, seven fish already counted for the day.
function stageCover(G, rng) {
  G.spot = SPOTS[2];
  G.phase = PHASES[2];
  G.day = 2;
  G.castsMade = 9;
  G.wallet.coins = 342;
  G.tackle = { rodTier: 2, reelTier: 2, baitId: 'glow', baitStock: { shrimp: 4, glow: 2 } };
  seedLog(G, [
    ['glass-minnow', 0.22, 24, 6, 'old-pier', 'dawn'],
    ['ember-snapper', 1.84, 52, 71, 'old-pier', 'dawn'],
    ['reef-parrotfish', 2.41, 58, 128, 'coral-reef', 'noon'],
    ['coral-grouper', 3.9, 74, 196, 'coral-reef', 'noon'],
    ['moon-mackerel', 1.57, 56, 54, 'deep-channel', 'dusk'],
    ['deep-lanternfish', 0.94, 38, 61, 'deep-channel', 'dusk'],
    ['channel-catfish', 4.62, 82, 187, 'deep-channel', 'dusk'],
  ]);
  G.species = speciesById('storm-marlin');
  G.fish = { speciesId: 'storm-marlin', kg: 16.4, lengthCm: 212, value: 1673 };
  G.fight = createFight({ species: G.species, fish: G.fish, castDistanceM: 34, reel: currentReel(G.tackle) });
  G.fight.tension = 68;
  G.fight.distanceM = 27.5;
  G.fight.stamina = 44;
  G.fight.phase = 'telegraph';
  G.fight.leapTimer = 0.34;
  G.fightCall = '⚠ SURGE COMING!';
  G.mode = 'fight';
  G.hint = 'HOLD to reel · RELEASE through the surge · watch the tension';
  G.message = '';
  // The leaping fish, frozen at the top of its arc on the line.
  G.stagedFish = { x: 806, y: WATER_Y - 118, angle: -0.42, size: 252 };
  void rng;
}

function stageTitle(G, rng) {
  G.spot = SPOTS[0];
  G.phase = PHASES[0];
  G.day = 1;
  G.castsMade = 0;
  G.wallet.coins = 60;
  G.mode = 'title';
  G.cast = { x: 852, y: WATER_Y, vx: 0, vy: 0, power: 0.7, splashed: true, distanceM: 36, ripples: [{ x: 852, r: 30, alpha: 0.5 }, { x: 852, r: 58, alpha: 0.28 }] };
  G.species = speciesById('ember-snapper');
  G.bite = createBite(rng, G.species);
  G.hint = '';
}

function stageCatch(G, rng) {
  G.spot = SPOTS[0];
  G.phase = PHASES[0];
  G.day = 3;
  G.castsMade = 3;
  G.wallet.coins = 218;
  G.tackle = { rodTier: 1, reelTier: 1, baitId: 'shrimp', baitStock: { shrimp: 4, glow: 1 } };
  seedLog(G, [
    ['glass-minnow', 0.18, 22, 5, 'old-pier', 'dawn'],
    ['shade-perch', 0.74, 34, 21, 'old-pier', 'dawn'],
    ['ember-snapper', 2.26, 58, 88, 'old-pier', 'dawn'],
    ['mangrove-archer', 0.96, 40, 44, 'mangrove-shade', 'dawn'],
    ['balloon-puffer', 1.12, 36, 49, 'old-pier', 'dawn'],
  ]);
  const fish = { speciesId: 'sunscale-carp', kg: 4.82, lengthCm: 104, value: 526 };
  G.species = speciesById('sunscale-carp');
  G.fish = fish;
  G.lastCatch = recordCatch(G.log, G.book, fish, { spotId: 'old-pier', phaseId: 'dawn' });
  G.mode = 'caught';
  G.shotLayout = 'catch-log';
  G.hint = 'ENTER / click — keep fishing · L — log book · B — sell & shop';
  void rng;
}

function stageShop(G, rng) {
  G.spot = SPOTS[1];
  G.phase = PHASES[1];
  G.day = 2;
  G.castsMade = 6;
  G.wallet.coins = 486;
  G.tackle = { rodTier: 1, reelTier: 1, baitId: 'shrimp', baitStock: { shrimp: 5, glow: 2 } };
  seedLog(G, [
    ['ember-snapper', 1.64, 49, 63, 'old-pier', 'dawn'],
    ['reef-parrotfish', 2.88, 66, 153, 'coral-reef', 'noon'],
    ['coral-grouper', 4.35, 80, 219, 'coral-reef', 'noon'],
    ['balloon-puffer', 0.88, 31, 38, 'coral-reef', 'noon'],
    ['reef-parrotfish', 1.92, 54, 102, 'coral-reef', 'noon'],
    ['shade-perch', 0.61, 30, 17, 'old-pier', 'dawn'],
  ]);
  G.mode = 'aim';
  G.overlay = 'shop';
  G.hint = 'R rod · F reel · S sell the creel · click bait to stock up · B close';
  void rng;
}
