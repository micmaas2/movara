import { describe, expect, it } from "vitest";
import type { CoachData } from "@/lib/domain/insights";
import type { ActivityRow } from "@/lib/domain/types";
import { progressRows } from "@/lib/domain/verdict";
import { goalWeeks, lastWeek } from "@/lib/domain/week-goal";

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
});
describe("onderdelen van Analyse", () => {
  const d = (x: Partial<CoachData>): CoachData => ({ today, goal: "muscle", activities: [], lifts: [], tests: [], protein: [], proteinGoal: 150, weights: [], sleep: [], recovery: [], ...x });
  const tests = (id: string, from: number, to: number) => [{ exerciseId: id, exerciseSlug: id, exerciseName: id, date: "2026-09-20", kg: from }, { exerciseId: id, exerciseSlug: id, exerciseName: id, date: "2026-12-20", kg: to }];
  it("zegt niets zonder gegevens", () => { expect(Object.values(progressRows(d({}))).every((r) => r.direction === null)).toBe(true); });
  it("volgt de krachtmetingen", () => {
    const up = progressRows(d({ tests: [...tests("a", 100, 112), ...tests("b", 100, 101)], activities: [act("ride", "2026-12-19", 48)] }));
    expect(up).toMatchObject({ kracht: { text: "Sterker op 1 van 2 apparaten", direction: "up" }, cardio: { text: "12 min per week", direction: null }, gewicht: { direction: null } });
    expect(progressRows(d({ tests: tests("a", 100, 90) })).kracht.direction).toBe("down"); expect(progressRows(d({ tests: tests("a", 100, 101) })).kracht.direction).toBe("same");
  });
  it("noemt je pas fitter als je sneller loopt bij dezelfde hartslag", () => {
    const run = (date: string, km: number) => act("run", date, 30, { distanceM: km * 1000, avgHr: 150 });
    const runs = ["2026-11-01", "2026-11-05", "2026-11-09"].map((x) => run(x, 5)), now = ["2026-12-10", "2026-12-15", "2026-12-20"];
    expect(progressRows(d({ activities: [...runs, ...now.map((x) => run(x, 5.5))] })).cardio.direction).toBe("up"); expect(progressRows(d({ activities: [...runs, ...now.slice(1).map((x) => run(x, 6))] })).cardio.direction).toBeNull();
  });
  it("legt gewicht naast je hoofddoel", () => {
    const weights = Array.from({ length: 8 }, (_, i) => ({ date: `2026-12-${String(4 + i * 3).padStart(2, "0")}`, value: 80 - i * 0.3 }));
    expect(progressRows(d({ weights })).gewicht).toMatchObject({ direction: "down" }); expect(progressRows(d({ weights, goal: "fat_loss" })).gewicht.text).toContain("past bij je doel");
  });
});
