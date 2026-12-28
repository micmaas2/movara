import { describe, expect, it } from "vitest";
import { addDays } from "@/lib/domain/dates";
import { dayTip, TEXT_MAX, TITLE_MAX } from "@/lib/domain/day-tip";
import type { CoachData } from "@/lib/domain/insights";
import type { ActivityRow, LiftSession, MuscleId } from "@/lib/domain/types";

const today = "2026-12-28", ago = (n: number) => addDays(today, -n);
const act = (category: ActivityRow["category"], n: number, min = 40) => ({ id: `${category}${n}`, category, date: ago(n), startedAt: `${ago(n)}T10:00:00Z`, durationS: min * 60, distanceM: null, avgHr: null }) as ActivityRow;
const lift = (slug: string, n: number, weightKg: number, primary: MuscleId[] = ["back"], sets = 3) => ({ activityId: ago(n), workoutId: ago(n), exerciseId: slug, exerciseSlug: slug, exerciseName: slug, date: ago(n), primary, secondary: [], incrementKg: 1, repMin: null, repMax: null, sets: Array.from({ length: sets }, () => ({ weightKg, reps: 12, rir: null, isWarmup: false })) }) as unknown as LiftSession;
const data = (o: Partial<CoachData>): CoachData => ({ today, goal: "muscle", activities: [], lifts: [], tests: [], protein: [], proteinGoal: 150, weights: [], sleep: [], recovery: [], ...o });
const key = (...activities: ActivityRow[]) => dayTip(data({ activities })).key;

describe("coachtip over de dag", () => {
  it("gaat over wat je vandaag deed", () => {
    expect(dayTip(data({ activities: [act("strength", 0)] }))).toMatchObject({ title: "Mooi, kracht zit erop", text: "Een rustige loop is morgen een goede afwisseling." });
    expect(dayTip(data({ activities: [act("run", 0)] })).text).toContain("Kracht is morgen"); expect(dayTip(data({ activities: [act("strength", 0), act("ride", 0)] })).title).toBe("Kracht en cardio zitten erop");
    expect(dayTip(data({ activities: [act("run", 0), act("strength", 1), act("ride", 2)] })).text).toContain("Morgen rust");
    expect(dayTip(data({ lifts: [lift("a", 18, 60), lift("a", 10, 60), lift("a", 3, 60), lift("a", 0, 66)] }))).toMatchObject({ key: "won", title: "Je ging zwaarder" });
  });
  it("kiest anders wat vandaag goed past", () => {
    expect(key(act("strength", 1))).toBe("run"); expect(key(act("run", 1))).toBe("strength"); expect(key(act("strength", 1), act("ride", 1))).toBe("easy"); expect(key(act("strength", 1), act("ride", 1, 6))).toBe("run");
    expect(key(act("strength", 1), act("run", 2), act("ride", 3))).toBe("rest"); expect(key(act("strength", 2), act("run", 5))).toBe("run"); expect(key(act("run", 2), act("strength", 5))).toBe("strength"); expect(key(act("run", 12))).toBe("restart"); expect(key()).toBe("none");
    expect(dayTip(data({ lifts: [lift("leg", 1, 100, ["quads"])] })).text).toContain("Je benen kregen gisteren veel werk"); expect(dayTip(data({ activities: [act("run", 1)] }), [{ key: "load_total", confidence: "medium", observation: "" }]).key).toBe("calm");
    expect(dayTip(data({ activities: [act("run", 1)], sleep: [{ date: today, minutes: 300, quality: null }] })).key).toBe("tired");
  });
  it("past altijd in het blok en zegt nooit dat je nog moet", () => {
    const kinds = ["strength", "run", "ride", "walk"] as const, seen = new Set<string>();
    for (let mask = 0; mask < 4096; mask++) {
      const activities = Array.from({ length: 12 }, (_, i) => i).filter((i) => mask & (1 << i)).map((i) => act(kinds[i % 4], Math.floor(i / 4) + (mask % 3 ? 0 : 1)));
      const t = dayTip({ ...data({ activities }), today: mask % 2 ? today : addDays(today, 1) }); seen.add(t.title); expect(t.title.length, t.title).toBeLessThanOrEqual(TITLE_MAX); expect(t.text.length, t.text).toBeLessThanOrEqual(TEXT_MAX); expect(`${t.title} ${t.text}`).not.toMatch(/moet|weekdoel|!/);
    }
    expect(seen.size).toBeGreaterThan(10);
  });
});
