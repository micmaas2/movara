import { expect, test } from "vitest";
import { addDays, isoWeekday } from "@/lib/domain/dates";
import { demoMeals } from "@/lib/domain/demo-food";
import { foodPatterns } from "@/lib/domain/food-patterns";
import { proteinFloor } from "@/lib/domain/body";

/** Gram eiwit per 100 gram, zoals in de voedingslijst. */
const PROTEIN: Record<string, number> = { havermout: 13.5, "halfvolle-melk": 3.5, volkorenbrood: 11, "kaas-48": 24, achterham: 19, pindakaas: 24, "magere-kwark": 10, "whey-eiwitpoeder": 78, ei: 12.5, "ongezouten-gemengde-noten": 18 };
/** De demo weegt 81 kg met 145 gram als doel, en de app toetst aan de ondergrens daarvan. */
const GOAL = proteinFloor(145);
const rng = (seed: number) => () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };

test("de demo toont op elke datum een patroon in het eten", () => {
  const without: string[] = [];
  for (let n = 0; n < 1000; n++) {
    const today = addDays("2026-12-01", n), rand = rng(n + 1);
    for (let warm = 0; warm < 5; warm++) rand();
    const days = Array.from({ length: 42 }, (_, i) => addDays(today, -i - 1)).filter(() => rand() < 0.9).map((date) => {
      const d = demoMeals(rand, isoWeekday(date) > 5, false);
      return { date, goal: GOAL, dinner: true, items: [...d.foods.map(([slug, g]) => ({ name: slug, foodId: slug, protein: (PROTEIN[slug] * g) / 100 })), { name: "Avondeten", foodId: null, protein: d.dinner! }] };
    });
    if (!foodPatterns({ today, days, sport: new Set(), portions: [] }).length) without.push(today);
  }
  expect(without).toEqual([]);
});

test("vandaag heeft nog geen avondeten", () => {
  expect(demoMeals(() => 0.5, false, true).dinner).toBeNull();
});
