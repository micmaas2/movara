import { describe, expect, it } from "vitest";
import { addDays, isoWeekday } from "@/lib/domain/dates";
import { combine, dinnerAhead, foodPlan } from "@/lib/domain/food-plan";
import type { ActivityRow } from "@/lib/domain/types";

const today = "2026-12-28", portions = [{ label: "Yoghurt", protein: 10 }, { label: "Kwark", protein: 21 }, { label: "Scoop whey", protein: 24 }, { label: "Ei", protein: 7 }];
const act = (category: ActivityRow["category"], date = today, min = 40) => ({ category, date, durationS: min * 60 }) as ActivityRow;
type In = Parameters<typeof foodPlan>[0];
const plan = (o: Partial<In>) => foodPlan({ today, hour: 14, protein: 100, goal: 145, entries: 3, portions, days: [], activities: [], ...o });

describe("voeding vandaag", () => {
  it("zegt hoeveel eiwit nog en waarmee", () => {
    expect(plan({}).need).toMatchObject({ title: "Nog 45 gram eiwit", left: 45, part: 45, picks: [{ label: "Kwark", times: 1 }, { label: "Scoop whey", times: 1 }], text: "Dat is bijvoorbeeld een bak kwark en een scoop whey." }); expect(plan({ protein: 143 }).need.title).toBe("Je eiwit voor vandaag is binnen");
    expect(combine(portions, 7)).toBe("een ei"); expect(combine([], 40)).toBeNull(); expect(combine([{ label: "Broodje kip", protein: 20 }], 40)).toBe("twee keer broodje kip");
  });
  it("kijkt naar de tijd als er nog veel ligt, maar niet als er niets is ingevuld", () => {
    expect(plan({ protein: 15 }).need).toMatchObject({ key: "behind", text: expect.stringContaining("je volgende maaltijd") }); expect(plan({ protein: 0, entries: 0 }).need.key).toBe("spread");
    expect(plan({ protein: 0, entries: 0, hour: 8 }).need.text).toContain("Neem nu ongeveer 35 gram"); expect(plan({ protein: 40, hour: 21 }).need.text).toContain("niet allemaal meer");
  });
  it("rekent op een gewoon avondeten zolang het er niet staat", () => {
    expect(dinnerAhead(["Kwark"], 14)).toBe(30); expect(dinnerAhead(["Avondeten"], 14)).toBe(0); expect(dinnerAhead([], 20)).toBe(0);
    expect(plan({ dinner: 30, protein: 95 }).need).toMatchObject({ left: 50, dinner: 30, part: 50, picks: [{ label: "Kwark" }, { label: "Avondeten", protein: 30 }], text: expect.stringContaining("Daarnaast nog 20 gram, bijvoorbeeld een bak kwark") });
    expect(plan({ dinner: 30, protein: 120 }).need).toMatchObject({ left: 25, dinner: 25, key: "dinner", picks: [{ label: "Avondeten" }] }); expect(plan({ dinner: 30, protein: 145 }).need).toMatchObject({ key: "met", dinner: 0 });
    // Van de 105 gram komt er 30 uit het avondeten, de rest gaat over twee momenten.
    expect(plan({ dinner: 30, protein: 40 }).need).toMatchObject({ part: 40, text: expect.stringContaining("al 30 gram gerekend") });
  });
  it("past bij wat je vandaag deed", () => {
    expect(plan({ activities: [act("strength")] }).moment.key).toBe("after_strength"); expect(plan({ activities: [act("run", today, 70)] }).moment.key).toBe("after_long"); expect(plan({ activities: [act("run")] }).moment.key).toBe("after_cardio");
    expect(plan({ activities: [act("run", "2026-12-27")] }).moment.text).toContain("banaan"); expect(plan({ hour: 21 }).moment.key).toBe("evening");
  });
  it("geeft één tip voor de week, uit je eigen cijfers als die er zijn", () => {
    const days = (f: (d: string) => number, n = 21) => Array.from({ length: n }, (_, i) => addDays(today, -i - 1)).map((date) => ({ date, grams: f(date), goal: 145 }));
    expect(plan({ days: days((d) => (isoWeekday(d) > 5 ? 90 : 140)) }).week).toMatchObject({ key: "weekend", text: expect.stringContaining("gemiddeld 140 gram, in het weekend 90") });
    expect(plan({ days: days(() => 95) }).week.key).toBe("fixed"); const a = plan({ days: days(() => 145) }).week, b = plan({ today: "2027-01-06" }).week; expect(a.key).not.toBe(b.key); expect(`${a.text}${b.text}`).not.toContain("Je at");
  });
});
