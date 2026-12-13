// The fish themselves: twelve species, each with its own silhouette,
// colours, home waters, waking hours, and price. Which one finds the
// bait depends on spot + time of day + bait + how far the cast flew.

export const SPECIES = [
  { id: 'glass-minnow', name: 'Glass Minnow', rarity: 1, shape: 'minnow',
    kg: [0.08, 0.35], cmPerKg: 42, coinsPerKg: 22, strength: 0.25,
    spots: ['old-pier', 'mangrove-shade'], phases: ['dawn', 'noon', 'dusk'],
    baits: { worm: 1.6, shrimp: 0.7, glow: 0.4 },
    colors: { body: '#cfe8ec', belly: '#f4fbfc', fin: '#9fd0d8', pattern: '#7fb8c4' },
    note: 'Nearly see-through; you catch the glint, not the fish.' },
  { id: 'ember-snapper', name: 'Ember Snapper', rarity: 2, shape: 'snapper',
    kg: [0.6, 3.2], cmPerKg: 24, coinsPerKg: 34, strength: 0.55,
    spots: ['old-pier', 'coral-reef'], phases: ['dawn', 'dusk'],
    baits: { worm: 1, shrimp: 1.7, glow: 0.6 },
    colors: { body: '#e2603c', belly: '#f7b267', fin: '#b83a26', pattern: '#ffd166' },
    note: 'Glows like a coal when the light goes low.' },
  { id: 'moon-mackerel', name: 'Moon Mackerel', rarity: 2, shape: 'mackerel',
    kg: [0.5, 2.6], cmPerKg: 30, coinsPerKg: 30, strength: 0.6,
    spots: ['old-pier', 'deep-channel'], phases: ['dusk', 'night'],
    baits: { worm: 0.8, shrimp: 1.2, glow: 1.8 },
    colors: { body: '#4a7fb5', belly: '#dfe9f2', fin: '#2e5a87', pattern: '#16324f' },
    note: 'Silver bars that catch moonlight in stripes.' },
  { id: 'reef-parrotfish', name: 'Reef Parrotfish', rarity: 3, shape: 'parrot',
    kg: [0.8, 4.0], cmPerKg: 20, coinsPerKg: 46, strength: 0.65,
    spots: ['coral-reef'], phases: ['noon', 'dawn'],
    baits: { worm: 0.7, shrimp: 1.8, glow: 0.5 },
    colors: { body: '#1fae8f', belly: '#a8e6c9', fin: '#f2a65a', pattern: '#e05e8a' },
    note: 'A beak like a parrot and a coat like a carnival.' },
  { id: 'coral-grouper', name: 'Coral Grouper', rarity: 3, shape: 'grouper',
    kg: [1.2, 6.5], cmPerKg: 17, coinsPerKg: 44, strength: 0.85,
    spots: ['coral-reef', 'deep-channel'], phases: ['noon', 'dusk'],
    baits: { worm: 0.6, shrimp: 1.6, glow: 0.8 },
    colors: { body: '#8a6d4b', belly: '#d9c39a', fin: '#5f4a30', pattern: '#4a3823' },
    note: 'Mottled, patient, and heavier than it looks.' },
  { id: 'deep-lanternfish', name: 'Deep Lanternfish', rarity: 3, shape: 'lantern',
    kg: [0.4, 1.8], cmPerKg: 26, coinsPerKg: 58, strength: 0.5,
    spots: ['deep-channel'], phases: ['night', 'dusk'],
    baits: { worm: 0.4, shrimp: 0.8, glow: 2.4 },
    colors: { body: '#2b3a67', belly: '#5468a8', fin: '#1c2747', pattern: '#ffe66d' },
    note: 'Carries its own lamp up from the dark.' },
  { id: 'channel-catfish', name: 'Channel Catfish', rarity: 3, shape: 'catfish',
    kg: [1.5, 8.0], cmPerKg: 15, coinsPerKg: 36, strength: 1.0,
    spots: ['deep-channel', 'mangrove-shade'], phases: ['night', 'dawn'],
    baits: { worm: 1.8, shrimp: 1.1, glow: 0.5 },
    colors: { body: '#5d6d7e', belly: '#c9d4dd', fin: '#3d4a57', pattern: '#2c3844' },
    note: 'Whiskers first, opinions second.' },
  { id: 'mangrove-archer', name: 'Mangrove Archer', rarity: 2, shape: 'archer',
    kg: [0.3, 1.4], cmPerKg: 28, coinsPerKg: 40, strength: 0.45,
    spots: ['mangrove-shade'], phases: ['noon', 'dawn', 'dusk'],
    baits: { worm: 1.4, shrimp: 1.3, glow: 0.6 },
    colors: { body: '#a8b56b', belly: '#eef0d8', fin: '#77813f', pattern: '#3f4a22' },
    note: 'Spits water jets at insects. Aims better than most.' },
  { id: 'shade-perch', name: 'Shade Perch', rarity: 1, shape: 'perch',
    kg: [0.25, 1.2], cmPerKg: 30, coinsPerKg: 24, strength: 0.4,
    spots: ['mangrove-shade', 'old-pier'], phases: ['dawn', 'noon', 'dusk', 'night'],
    baits: { worm: 1.5, shrimp: 1, glow: 0.7 },
    colors: { body: '#7d9b76', belly: '#e6efdc', fin: '#55704e', pattern: '#39513a' },
    note: 'Striped, steady, always somewhere in the shade.' },
  { id: 'balloon-puffer', name: 'Balloon Puffer', rarity: 2, shape: 'puffer',
    kg: [0.4, 1.6], cmPerKg: 22, coinsPerKg: 38, strength: 0.5,
    spots: ['coral-reef', 'old-pier'], phases: ['noon', 'dusk'],
    baits: { worm: 1.2, shrimp: 1.4, glow: 0.8 },
    colors: { body: '#e8c95a', belly: '#faf0c8', fin: '#c9a63a', pattern: '#8a6d1f' },
    note: 'Inflates when offended. Frequently offended.' },
  { id: 'sunscale-carp', name: 'Sunscale Carp', rarity: 4, shape: 'carp',
    kg: [1.0, 5.5], cmPerKg: 19, coinsPerKg: 95, strength: 0.9,
    spots: ['old-pier', 'mangrove-shade'], phases: ['dawn'],
    baits: { worm: 1.2, shrimp: 1.6, glow: 1 },
    colors: { body: '#f0a832', belly: '#ffe9b8', fin: '#e05e2b', pattern: '#ffdf9e' },
    note: 'Gold patches like coins under the pier at first light.' },
  { id: 'storm-marlin', name: 'Storm Marlin', rarity: 5, shape: 'marlin',
    kg: [6, 22], cmPerKg: 11, coinsPerKg: 85, strength: 1.7,
    spots: ['deep-channel'], phases: ['dusk', 'night'],
    baits: { worm: 0.3, shrimp: 1.1, glow: 2.0 },
    colors: { body: '#2e5f8a', belly: '#e8f1f8', fin: '#173f5e', pattern: '#9fd0e8' },
    note: 'A spear with a sail. The channel keeps one for legends.' },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// How likely each species is to be the one circling the bobber right now.
export function speciesWeights({ spotId, phaseId, baitId, castDistanceM }) {
  const farBonus = Math.max(0, (castDistanceM - 22) / 30); // long casts reach bigger fish
  return SPECIES.map((sp) => {
    let w = 10 / Math.pow(sp.rarity, 1.7);
    if (sp.spots.includes(spotId)) w *= 6; else w *= 0.12;
    if (sp.phases.includes(phaseId)) w *= 3.2; else w *= 0.18;
    w *= sp.baits[baitId] ?? 1;
    w *= 1 + farBonus * (sp.rarity - 1) * 0.55;
    return { species: sp, weight: w };
  });
}

export function pickSpecies(rng, context) {
  const rows = speciesWeights(context);
  return rng.weighted(rows).species;
}

// Roll an individual fish: weight (bell curve inside the species range),
// length from weight, and its market value in coins.
export function rollFish(rng, species) {
  const t = rng.bell();
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * Math.pow(t, 1.25);
  const lengthCm = Math.round(kg * species.cmPerKg + species.kg[0] * 14);
  const value = Math.max(3, Math.round(kg * species.coinsPerKg * (0.5 + species.rarity * 0.08)));
  return { speciesId: species.id, kg: Math.round(kg * 100) / 100, lengthCm, value };
}

export function rarityStars(rarity) {
  return '★'.repeat(rarity) + '☆'.repeat(5 - rarity);
}
