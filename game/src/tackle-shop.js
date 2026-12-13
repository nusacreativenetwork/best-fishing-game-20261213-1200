// Gear that changes the cast and the fight: rods throw farther and
// straighter, reels forgive more tension, baits change who comes calling.
// Prices are tuned so one good day buys the first real upgrade.

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Rod', price: 0, castPower: 1.0, accuracy: 0.82,
    blurb: 'Bends like a promise. Throws to 30 m.' },
  { id: 'fiberglass', name: 'Fiberglass Rod', price: 150, castPower: 1.22, accuracy: 0.9,
    blurb: 'Honest flex, longer reach — throws to 38 m.' },
  { id: 'carbon', name: 'Carbon Pro Rod', price: 450, castPower: 1.45, accuracy: 0.96,
    blurb: 'Feather-light, casts like a whip to 46 m.' },
  { id: 'tidewright', name: 'Tidewright Master', price: 1000, castPower: 1.7, accuracy: 1,
    blurb: 'Hand-wrapped for the deep channel. 55 m, dead straight.' },
];

export const REELS = [
  { id: 'tin', name: 'Tin Reel', price: 0, strain: 1.0, drag: 1.0,
    blurb: 'Squeaks under pressure. Tension climbs fast.' },
  { id: 'brass', name: 'Brass Reel', price: 130, strain: 0.8, drag: 1.15,
    blurb: 'Smooth drag; tension climbs 20% slower.' },
  { id: 'dragmaster', name: 'Dragmaster Reel', price: 400, strain: 0.62, drag: 1.32,
    blurb: 'Gives line gracefully through a surge.' },
  { id: 'abyssal', name: 'Abyssal Reel', price: 900, strain: 0.45, drag: 1.5,
    blurb: 'Built for marlin. Forgives almost everything.' },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 0, pack: 0,
    blurb: 'Free and endless. Minnows and catfish approve.' },
  { id: 'shrimp', name: 'River Shrimp', price: 25, pack: 6,
    blurb: '6 per pack. Snappers, parrotfish, grouper come running.' },
  { id: 'glow', name: 'Glow Lure', price: 60, pack: 4,
    blurb: '4 per pack. Lanternfish, mackerel, marlin at dusk/night.' },
];

export function createTackle() {
  return { rodTier: 0, reelTier: 0, baitId: 'worm', baitStock: { shrimp: 3, glow: 1 } };
}

export function currentRod(tackle) { return RODS[tackle.rodTier]; }
export function currentReel(tackle) { return REELS[tackle.reelTier]; }
export function currentBait(tackle) { return BAITS.find((b) => b.id === tackle.baitId); }

// Spend one bait on a cast; running out falls back to worms.
export function consumeBait(tackle) {
  if (tackle.baitId === 'worm') return 'worm';
  if ((tackle.baitStock[tackle.baitId] || 0) > 0) {
    tackle.baitStock[tackle.baitId] -= 1;
    return tackle.baitId;
  }
  tackle.baitId = 'worm';
  return 'worm';
}

export function cycleBait(tackle) {
  const order = BAITS.map((b) => b.id);
  let i = order.indexOf(tackle.baitId);
  for (let step = 0; step < order.length; step++) {
    i = (i + 1) % order.length;
    const id = order[i];
    if (id === 'worm' || (tackle.baitStock[id] || 0) > 0) { tackle.baitId = id; break; }
  }
  return tackle.baitId;
}

// Pure purchase rules, shared by the shop screen and the logic tests.
// Returns {ok, message}; mutates wallet/tackle only on success.
export function buyRod(wallet, tackle) {
  const next = RODS[tackle.rodTier + 1];
  if (!next) return { ok: false, message: 'You already own the finest rod.' };
  if (wallet.coins < next.price) return { ok: false, message: `Need ${next.price} coins for the ${next.name}.` };
  wallet.coins -= next.price;
  tackle.rodTier += 1;
  return { ok: true, message: `${next.name} is yours. Cast farther!` };
}

export function buyReel(wallet, tackle) {
  const next = REELS[tackle.reelTier + 1];
  if (!next) return { ok: false, message: 'No reel outclasses the Abyssal.' };
  if (wallet.coins < next.price) return { ok: false, message: `Need ${next.price} coins for the ${next.name}.` };
  wallet.coins -= next.price;
  tackle.reelTier += 1;
  return { ok: true, message: `${next.name} fitted. Tension forgiven.` };
}

export function buyBait(wallet, tackle, baitId) {
  const bait = BAITS.find((b) => b.id === baitId);
  if (!bait || bait.pack === 0) return { ok: false, message: 'Worms are free — dig away.' };
  if (wallet.coins < bait.price) return { ok: false, message: `Need ${bait.price} coins for ${bait.name}.` };
  wallet.coins -= bait.price;
  tackle.baitStock[baitId] = (tackle.baitStock[baitId] || 0) + bait.pack;
  tackle.baitId = baitId;
  return { ok: true, message: `${bait.pack} × ${bait.name} in the tin.` };
}
