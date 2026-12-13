// Deterministic random numbers: a seeded generator so a staged scene, an
// automated play-through, and a logic test all replay exactly the same day
// of fishing. Live play seeds from the clock; shots and tests pin the seed.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed) {
  let state = (typeof seed === 'string' ? hashSeed(seed) : seed >>> 0) || 1;
  const next = () => {
    // mulberry32: tiny, fast, good enough for fish.
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    chance: (p) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    // Weighted choice over [{weight, ...}] rows; returns the chosen row.
    weighted(rows) {
      let total = 0;
      for (const r of rows) total += Math.max(0, r.weight);
      if (total <= 0) return rows[0] || null;
      let roll = next() * total;
      for (const r of rows) {
        roll -= Math.max(0, r.weight);
        if (roll <= 0) return r;
      }
      return rows[rows.length - 1];
    },
    // A bell-ish roll in [0,1] for fish weights: most fish are ordinary,
    // a few are the one you tell stories about.
    bell() {
      return (next() + next() + next()) / 3;
    },
  };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
