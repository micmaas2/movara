/** Vaste willekeur, zodat de demo reproduceerbaar is. */
export function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Wat iemand in de voorbeeldgegevens op één dag eet, buiten het avondeten. `dinner` is de eiwit van het avondeten. */
export function demoMeals(rand: () => number, weekend: boolean, today: boolean): { foods: [slug: string, grams: number][]; dinner: number | null } {
  const pick = <T,>(x: T[]) => x[Math.floor(rand() * x.length)];
  const foods: [string, number][] = [["havermout", 60], ["halfvolle-melk", 200], ["volkorenbrood", 140], [pick(["kaas-48", "achterham", "pindakaas"]), 40]];
  // Vandaag is nog niet compleet: het avondeten volgt nog.
  const dinner = today ? null : pick([30, 30, 45]);
  // In het weekend blijven kwark, whey en ei weg, zodat er op elke datum een patroon te zien is en niet alleen bij gunstig toeval.
  const some = (chance: number, slug: string, grams: number) => { if (rand() < chance) foods.push([slug, grams]); };
  some(weekend ? 0 : 0.9, "magere-kwark", 250); some(weekend ? 0 : 0.5, "whey-eiwitpoeder", 30); some(weekend ? 0 : 0.35, "ei", 110); some(0.5, "ongezouten-gemengde-noten", 25);
  return { foods, dinner };
}
