import { describe, expect, it } from "vitest";
import type { CoachData } from "@/lib/domain/insights";
import type { ActivityRow, LiftSession } from "@/lib/domain/types";
import { verdict } from "@/lib/domain/verdict";
import { goalWeeks, lastWeek } from "@/lib/domain/week-goal";
import { weekTip } from "@/lib/domain/week-tip";

const today = "2026-12-27", goal = { strength: 2, cardio: 1 }; // Een zondag.
const act = (category: ActivityRow["category"], date: string, minutes: number, more: Partial<ActivityRow> = {}) => ({ id: `${category}${date}`, category, date, icon: category, durationS: minutes * 60, distanceM: null, avgHr: null, ...more }) as ActivityRow;

describe("weekdoel", () => {
  it("telt dagen, en kort infietsen niet als cardio", () => {
    expect(lastWeek([act("strength", today, 60), act("strength", today, 30), act("ride", today, 9), act("ride", "2026-12-21", 15), act("strength", "2026-12-20", 60)], today)).toEqual({ strength: 1, cardio: 1 });
  });
  it("kijkt terug over volledige weken sinds je eerste activiteit", () => {
    const rows = [act("strength", "2026-12-14", 60), act("strength", "2026-12-20", 60), act("ride", "2026-12-17", 30), act("strength", "2026-12-10", 60), act("run", today, 30)];
    expect(goalWeeks(rows, today, goal)).toEqual({ met: 1, total: 2 }); expect(goalWeeks([], today, goal)).toEqual({ met: 0, total: 0 });
  });
  it("laat de tip eerst het weekdoel vullen", () => {
    const k = act("strength", "2026-12-24", 60), k2 = act("strength", "2026-12-26", 60);
    expect(weekTip([k], [], today, goal)).toMatchObject({ title: "Doe nog een krachttraining", why: "In de afgelopen 7 dagen deed je er 1 van 2.", step: "Ga vandaag of morgen." });
    expect(weekTip([act("strength", today, 60)], [], today, goal)?.step).toBe("Neem morgen rust en ga de dag erna weer.");
    expect(weekTip([k, k2], [], today, goal)?.title).toBe("Doe een keer cardio"); expect(weekTip([k, k2, act("run", today, 30)], [], today, goal)).toBeNull();
    const row = { activityId: k.id, workoutId: k.id, date: k.date, primary: ["back"], secondary: [], bodyweight: false, sets: [{ weightKg: 50, reps: 10, rir: null, isWarmup: false }] } as unknown as LiftSession;
    expect(weekTip([k, k2, act("walk", today, 30)], [row, { ...row, activityId: k2.id }], today, goal)?.title).toBe("Doe een extra set per apparaat");
  });
});
describe("conclusie op Analyse", () => {
  const d = (x: Partial<CoachData>): CoachData => ({ today, goal: "muscle", activities: [], lifts: [], tests: [], protein: [], proteinGoal: 150, weights: [], sleep: [], recovery: [], ...x });
  const tests = (id: string, from: number, to: number) => [{ exerciseId: id, exerciseSlug: id, exerciseName: id, date: "2026-09-20", kg: from }, { exerciseId: id, exerciseSlug: id, exerciseName: id, date: "2026-12-20", kg: to }];
  it("zegt niets zonder gegevens", () => { const v = verdict(d({})); expect(v.title).toBe("Nog te weinig gegevens voor een conclusie"); expect(v.rows.every((r) => r.direction === null)).toBe(true); });
  it("volgt de krachtmetingen", () => {
    const up = verdict(d({ tests: [...tests("a", 100, 112), ...tests("b", 100, 101)], activities: [act("ride", "2026-12-19", 48)] }));
    expect(up).toMatchObject({ title: "Je wordt sterker", rows: [{ text: "Sterker op 1 van 2 apparaten" }, { text: "12 min per week", direction: null }, { direction: null }] });
    expect(verdict(d({ tests: tests("a", 100, 90) })).title).toBe("Je kracht loopt terug"); expect(verdict(d({ tests: tests("a", 100, 101) })).title).toBe("Je kracht blijft ongeveer gelijk");
  });
  it("noemt je pas fitter als je sneller loopt bij dezelfde hartslag", () => {
    const run = (date: string, km: number) => act("run", date, 30, { distanceM: km * 1000, avgHr: 150 });
    const runs = ["2026-11-01", "2026-11-05", "2026-11-09"].map((x) => run(x, 5)), now = ["2026-12-10", "2026-12-15", "2026-12-20"];
    expect(verdict(d({ activities: [...runs, ...now.map((x) => run(x, 5.5))] })).title).toBe("Je wordt fitter"); expect(verdict(d({ activities: [...runs, ...now.slice(1).map((x) => run(x, 6))] })).rows[1].direction).toBeNull();
  });
  it("legt gewicht naast je hoofddoel", () => {
    const weights = Array.from({ length: 8 }, (_, i) => ({ date: `2026-12-${String(4 + i * 3).padStart(2, "0")}`, value: 80 - i * 0.3 }));
    expect(verdict(d({ weights })).rows[2]).toMatchObject({ direction: "down" }); expect(verdict(d({ weights, goal: "fat_loss" })).rows[2].text).toContain("past bij je doel");
  });
});
