// Reading the bobber: nibbles are lies, the plunge is truth. A fish
// circles, taps the bait a few times (fake-outs), then commits with a
// real bite and a short hook window. Strike on a nibble and you scare
// it; strike late and it is gone. Pure simulation, seeded and testable.

export function createBite(rng, species) {
  const nibbles = rng.int(1, 3);
  const schedule = [];
  let t = rng.range(1.1, 2.4);
  for (let i = 0; i < nibbles; i++) {
    schedule.push({ at: t, kind: 'nibble' });
    t += rng.range(0.9, 1.9);
  }
  schedule.push({ at: t + rng.range(0.4, 1.2), kind: 'bite' });
  return {
    speciesId: species.id, schedule, elapsed: 0, index: 0,
    state: 'waiting', // waiting | nibbling | biting | hooked | scared | missed
    stateTimer: 0,
    // Rare, strong fish give you less time to react.
    hookWindow: Math.max(0.42, 0.78 - species.rarity * 0.055 - species.strength * 0.06),
    nibbleCount: 0,
  };
}

// Returns events: 'nibble', 'bite', 'missed'.
export function stepBite(bite, dt) {
  const events = [];
  if (bite.state === 'hooked' || bite.state === 'scared' || bite.state === 'missed') return events;
  bite.elapsed += dt;
  bite.stateTimer -= dt;

  if (bite.state === 'nibbling' && bite.stateTimer <= 0) bite.state = 'waiting';

  if (bite.state === 'biting') {
    if (bite.stateTimer <= 0) {
      bite.state = 'missed';
      events.push('missed');
    }
    return events;
  }

  const next = bite.schedule[bite.index];
  if (next && bite.elapsed >= next.at) {
    bite.index += 1;
    if (next.kind === 'nibble') {
      bite.state = 'nibbling';
      bite.stateTimer = 0.45;
      bite.nibbleCount += 1;
      events.push('nibble');
    } else {
      bite.state = 'biting';
      bite.stateTimer = bite.hookWindow;
      events.push('bite');
    }
  }
  return events;
}

// The player struck. Returns 'hooked' | 'scared' | 'early'.
export function strikeBite(bite) {
  if (bite.state === 'biting') {
    bite.state = 'hooked';
    return 'hooked';
  }
  if (bite.state === 'nibbling') {
    bite.state = 'scared';
    return 'scared';
  }
  return 'early';
}

// How far the bobber dips right now, 0 (floating) to 1 (plunged under).
export function bobberDip(bite, time) {
  if (!bite) return 0;
  if (bite.state === 'biting') return 1;
  if (bite.state === 'nibbling') return 0.45 + Math.sin(time * 26) * 0.14;
  return 0;
}
