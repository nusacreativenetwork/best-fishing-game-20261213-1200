// The cast: hold to charge, aim with the mouse, release and watch the
// bobber fly. Rod tier stretches the throw; accuracy decides how close
// to the aim point it lands. Distance is depth, and depth is bigger fish.

import { clamp } from './seeded-random.js';

export const WATER_Y = 318;
export const PIER_X = 292;
export const ROD_TIP = { x: 372, y: 196 };

export function maxCastM(rod) {
  return Math.round(30 * rod.castPower);
}

// Charge oscillates so a held button overshoots if you daydream.
export function chargePower(heldSeconds) {
  const cycle = (heldSeconds * 0.85) % 2;
  return cycle <= 1 ? cycle : 2 - cycle;
}

// Tuned so a full-power bamboo cast lands near 30 m and the Tidewright
// Master reaches past 50 m into the deep channel's best water.
export function castSpeed(power, rod) {
  return 260 + power * 300 * rod.castPower;
}

export function launchCast({ power, angleDeg, rod, rng }) {
  const wobble = (1 - rod.accuracy) * rng.range(-7, 7);
  const angle = ((angleDeg + wobble) * Math.PI) / 180;
  const speed = castSpeed(power, rod);
  return {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    power, splashed: false, distanceM: 0, ripples: [],
  };
}

// One physics tick. Returns 'splash' on the tick the bobber meets water.
export function stepCast(cast, dt) {
  if (cast.splashed) return null;
  cast.vy += 780 * dt;
  cast.x += cast.vx * dt;
  cast.y += cast.vy * dt;
  cast.x = Math.min(cast.x, 1215);
  if (cast.y >= WATER_Y && cast.vy > 0) {
    cast.y = WATER_Y;
    cast.splashed = true;
    cast.distanceM = Math.max(4, Math.round(((cast.x - PIER_X) / 15.5) * 10) / 10);
    cast.ripples.push({ x: cast.x, r: 6, alpha: 0.85 });
    return 'splash';
  }
  return null;
}

export function bobberScreenX(distanceM) {
  return clamp(PIER_X + distanceM * 15.5, PIER_X + 60, 1215);
}

export function stepRipples(ripples, dt) {
  for (const r of ripples) { r.r += 46 * dt; r.alpha -= 0.55 * dt; }
  return ripples.filter((r) => r.alpha > 0.02);
}
