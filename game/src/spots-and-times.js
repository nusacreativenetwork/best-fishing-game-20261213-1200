// The four waters and the turning day. A spot changes the backdrop, the
// depth under the bobber, and which species live there; the time of day
// repaints the sky and wakes different fish. Both matter on every cast.

export const SPOTS = [
  {
    id: 'old-pier', name: 'Old Pier', depthM: 4, key: '1',
    blurb: 'Familiar planks, patient minnows, the odd golden surprise.',
    water: ['#2e7d8c', '#175263', '#0d3648'], tint: 'rgba(46,125,140,0.10)',
  },
  {
    id: 'coral-reef', name: 'Coral Reef', depthM: 8, key: '2',
    blurb: 'Bright coral heads and fish dressed for a festival.',
    water: ['#2fa8a0', '#177a7d', '#0c4d5c'], tint: 'rgba(47,168,160,0.10)',
  },
  {
    id: 'deep-channel', name: 'Deep Channel', depthM: 28, key: '3',
    blurb: 'Cold dark water. Big shadows. Bring a strong reel.',
    water: ['#27567e', '#173a5e', '#0a2340'], tint: 'rgba(39,86,126,0.12)',
  },
  {
    id: 'mangrove-shade', name: 'Mangrove Shade', depthM: 3, key: '4',
    blurb: 'Roots, still green shade, and archers that spit at flies.',
    water: ['#3d7d5f', '#24543f', '#14382a'], tint: 'rgba(61,125,95,0.10)',
  },
];

export const PHASES = [
  {
    id: 'dawn', name: 'Dawn', clock: '05:40',
    sky: ['#2c3e63', '#b56576', '#f2a65a', '#ffd9a0'],
    sun: { x: 0.78, y: 0.86, r: 44, color: '#ffb35c' }, light: 0.75,
  },
  {
    id: 'noon', name: 'Midday', clock: '12:10',
    sky: ['#3a7bd5', '#6fb3e8', '#a8d8f0', '#dff3fb'],
    sun: { x: 0.62, y: 0.16, r: 40, color: '#fff3b0' }, light: 1,
  },
  {
    id: 'dusk', name: 'Dusk', clock: '18:35',
    sky: ['#2b2a55', '#7b3f6e', '#e05e4e', '#ffb35c'],
    sun: { x: 0.84, y: 0.88, r: 52, color: '#ff8c42' }, light: 0.8,
  },
  {
    id: 'night', name: 'Night', clock: '21:50',
    sky: ['#060b24', '#101b3d', '#1c2f57', '#2a4470'],
    sun: { x: 0.8, y: 0.2, r: 30, color: '#e8ecf5' }, light: 0.45,
  },
];

export const CASTS_PER_PHASE = 4;
export const CASTS_PER_DAY = CASTS_PER_PHASE * PHASES.length;

export function phaseForCast(castsMade) {
  const idx = Math.min(PHASES.length - 1, Math.floor(castsMade / CASTS_PER_PHASE));
  return PHASES[idx];
}

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}
