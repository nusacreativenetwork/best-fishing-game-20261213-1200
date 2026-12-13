// The day's ledger: every catch counted, weighed, and priced, so the log
// can always answer "what was today worth?" — plus a species book that
// remembers first catches and personal bests across days.

import { speciesById } from './species-table.js';

export function createDayLog() {
  return { catches: [], soldCoins: 0, casts: 0, lost: 0, escaped: 0, broken: 0 };
}

export function createSpeciesBook() {
  return {}; // speciesId -> {count, bestKg}
}

export function recordCatch(log, book, fish, context) {
  const entry = {
    speciesId: fish.speciesId, kg: fish.kg, lengthCm: fish.lengthCm,
    value: fish.value, spotId: context.spotId, phaseId: context.phaseId,
    sold: false,
  };
  log.catches.push(entry);
  const prior = book[fish.speciesId];
  const isNewSpecies = !prior;
  const isBest = !prior || fish.kg > prior.bestKg;
  book[fish.speciesId] = {
    count: (prior?.count || 0) + 1,
    bestKg: Math.max(prior?.bestKg || 0, fish.kg),
  };
  return { entry, isNewSpecies, isBest };
}

export function dayTotals(log) {
  const count = log.catches.length;
  const kg = log.catches.reduce((sum, c) => sum + c.kg, 0);
  const creelValue = log.catches.filter((c) => !c.sold).reduce((s, c) => s + c.value, 0);
  const best = log.catches.reduce((a, c) => (!a || c.kg > a.kg ? c : a), null);
  const speciesCount = new Set(log.catches.map((c) => c.speciesId)).size;
  return {
    count, kg: Math.round(kg * 100) / 100, creelValue,
    soldCoins: log.soldCoins, dayWorth: creelValue + log.soldCoins,
    best, speciesCount,
  };
}

// Sell everything in the creel; returns coins earned.
export function sellCreel(log, wallet) {
  const totals = dayTotals(log);
  if (totals.creelValue <= 0) return 0;
  for (const c of log.catches) c.sold = true;
  log.soldCoins += totals.creelValue;
  wallet.coins += totals.creelValue;
  return totals.creelValue;
}

export function describeCatch(entry) {
  const sp = speciesById(entry.speciesId);
  return `${sp.name} — ${entry.kg.toFixed(2)} kg · ${entry.lengthCm} cm · ${entry.value} coins`;
}
