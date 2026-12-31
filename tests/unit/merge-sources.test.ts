import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sameCardio } from "@/lib/domain/activity-stats";
import { commitComposition, commitWeights, estimateFat, garminWeights } from "@/lib/domain/weight-parse";
import * as s from "@/db/schema";

vi.mock("server-only", () => ({}));
vi.mock("@/db", async () => ({ schema: await import("@/db/schema") }));
vi.mock("@/server/context", () => ({}));
const { mergeSources } = await import("@/server/activities"), { importWeights } = await import("@/server/weight-import");

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`, P = id(1), at = (m: number) => new Date(Date.UTC(2026, 5, 1, 17, m));
const pg = new PGlite(), db = drizzle(pg, { schema: s }), tx = db as never;
for (const f of readdirSync("drizzle").filter((x) => x.endsWith(".sql")).sort()) await pg.exec(readFileSync(`drizzle/${f}`, "utf8"));
type Extra = Partial<typeof s.activities.$inferInsert> & { hr?: number; kcal?: number; sets?: boolean };
async function put(n: number, kind: "garmin" | "commit", type: number, start: number, minutes: number, { hr, kcal, sets, ...x }: Extra = {}) {
  await db.insert(s.activities).values({ id: id(n), profileId: P, typeId: id(type), sourceId: id(kind === "garmin" ? 20 : 21), externalId: String(n), startedAt: at(start), timezone: "UTC", localDate: "2026-06-01", durationS: minutes * 60, ...x });
  await db.insert(s.activityMetrics).values({ activityId: id(n), avgHr: hr, maxHr: hr && hr + 30, calories: kcal, hrZones: hr ? { seconds: [1, 2, 3, 4, 5] } : null });
  if (sets) await db.insert(s.workouts).values({ profileId: P, activityId: id(n), name: "x", startedAt: at(start), finishedAt: at(start + minutes), status: "completed" });
}
const row = async (n: number) => (await db.select().from(s.activities).innerJoin(s.activityMetrics, eq(s.activityMetrics.activityId, s.activities.id)).where(eq(s.activities.id, id(n))))[0];
beforeEach(async () => {
  await db.delete(s.userProfiles); await db.delete(s.activityTypes);
  await db.insert(s.userProfiles).values({ id: P, name: "Test" } as never);
  await db.insert(s.activityTypes).values(["strength", "run", "walk", "ride"].map((category, i) => ({ id: id(10 + i), slug: category, name: category, category, icon: "x" })) as never);
  await db.insert(s.activitySources).values([{ id: id(20), profileId: P, kind: "garmin" }, { id: id(21), profileId: P, kind: "commit" }]);
});

describe("COMMIT en Garmin samenvoegen", () => {
  it("geeft de training de hartslag van het horloge, ook als die kopie al weg is, en vraagt niets meer", async () => {
    await put(30, "commit", 10, 0, 40, { sets: true, kcal: 100 }); await put(31, "garmin", 10, 2, 40, { hr: 110, kcal: 300, duplicateOf: id(30), deletedAt: at(90) });
    await put(32, "commit", 10, 200, 40, { sets: true, kcal: 100 }); await put(33, "garmin", 10, 202, 40, { hr: 120, duplicateOf: id(32) });
    await mergeSources(tx, P); await mergeSources(tx, P);
    expect((await row(30)).activity_metrics).toMatchObject({ avgHr: 110, maxHr: 140, calories: 300, hrZones: null }); expect((await row(31)).activities.deletedAt).not.toBeNull();
    expect((await row(32)).activity_metrics).toMatchObject({ avgHr: 120, calories: 100 }); expect((await row(33)).activities).toMatchObject({ duplicateOf: id(32), duplicateReviewed: true });
  });
  it("laat een eigen hartslag en eigen calorieën staan", async () => {
    await put(30, "commit", 10, 0, 40, { sets: true, hr: 99, kcal: 50 }); await put(31, "garmin", 10, 0, 40, { hr: 110, kcal: 300, duplicateOf: id(30) });
    await put(32, "commit", 10, 200, 40, { sets: true, kcal: 50, editedAt: at(300) }); await put(33, "garmin", 10, 200, 40, { hr: 120, kcal: 300, duplicateOf: id(32) });
    await mergeSources(tx, P);
    expect((await row(30)).activity_metrics).toMatchObject({ avgHr: 99, calories: 50 }); expect((await row(32)).activity_metrics).toMatchObject({ avgHr: 120, calories: 50 });
  });
  it("telt cardio één keer, en vraagt het alleen als de tijden verschoven zijn", async () => {
    await put(30, "commit", 12, 0, 20); await put(31, "garmin", 11, 1, 20, { hr: 140 });
    await put(32, "commit", 13, 100, 10); await put(33, "garmin", 13, 110, 11, { hr: 130 });
    await put(34, "commit", 13, 300, 10, { duplicateReviewed: true }); await put(35, "garmin", 13, 300, 10, { hr: 130 });
    await mergeSources(tx, P);
    expect((await row(30)).activities).toMatchObject({ duplicateOf: id(31), duplicateReviewed: true }); expect((await row(32)).activities).toMatchObject({ duplicateOf: id(33), duplicateReviewed: false });
    expect((await row(34)).activities.duplicateOf).toBeNull(); expect((await row(31)).activities.duplicateOf).toBeNull();
  });
  it("herkent dezelfde cardio niet aan een andere sport, duur of tijd", () => {
    const a = (category: string, start: number, min: number) => ({ id: "x", category, startedAt: at(start), durationS: min * 60, distanceM: null }) as never;
    expect(sameCardio(a("ride", 0, 20), a("run", 0, 20))).toBeNull(); expect(sameCardio(a("ride", 0, 20), a("ride", 0, 30))).toBeNull(); expect(sameCardio(a("ride", 0, 20), a("ride", 10, 20))).toBeNull(); expect(sameCardio(a("ride", 0, 20), a("ride", 20, 20))).toBe("shifted");
  });
});
describe("gewicht", () => {
  it("leest beide bronnen en laat onzin weg", () => {
    expect(garminWeights([{ date: "2026-06-01", kg: 70.123, fat: null }, { date: "x", kg: 70 }, { date: "2026-06-02", kg: 0 }])).toEqual([{ date: "2026-06-01", kg: 70.12, fatPct: null }]);
    expect(commitWeights([{ type: "WEIGHT_KG", history: [{ date: "2026-06-01", value: 71 }, { date: "2026-06-05", value: 70 }] }, { type: "BODY_FAT_PERCENTS", history: [{ date: "2026-06-01", value: 20.04 }] }, { type: "WATER", history: null }])).toEqual([{ date: "2026-06-01", kg: 71, fatPct: 20 }, { date: "2026-06-05", kg: 70, fatPct: null }]);
  });
  it("leest de uitgebreide meting, en neemt geen vetpercentage van een andere weegschaal over", () => {
    const m = (type: string, value: number, date = "2026-02-01") => ({ type, history: [{ date, value }] });
    expect(commitComposition([m("VISCERAL_FAT_LEVEL_CM2", 8), m("SKELETAL_MUSCLE_MASS_KG", 35.456), m("BODY_FAT_MASS_KG", 20), m("BODY_WATER_LITER", 0), { type: "BMI" }])).toEqual([{ date: "2026-02-01", fatKg: 20, leanKg: null, muscleKg: 35.46, waterL: null, visceral: 8 }]);
    expect(commitComposition([m("VISCERAL_FAT_LEVEL_CM2", 85)])[0].visceral).toBe(8.5);
    expect(garminWeights([{ date: "2026-02-01", kg: 80, fat: 17 }])).toEqual([{ date: "2026-02-01", kg: 80, fatPct: null }]);
  });
  it("schat het vet tussen twee metingen uit het gewicht, en niet te ver erna", () => {
    const p = (date: string, value: number, fat?: number) => ({ date, value, fat }), est = estimateFat([p("2026-01-01", 80), p("2026-02-01", 80, 20), p("2026-03-01", 82), p("2026-03-29", 80, 20), p("2026-04-20", 78), p("2026-08-01", 78)]);
    expect(est).toEqual([{ date: "2026-02-01", value: 20, measured: true }, { date: "2026-03-01", value: 22, measured: false }, { date: "2026-03-29", value: 20, measured: true }, { date: "2026-04-20", value: 17.9, measured: false }]);
    expect(estimateFat([p("2026-02-01", 80, 20), p("2026-02-20", 82)])).toEqual([{ date: "2026-02-01", value: 20, measured: true }]);
  });
  it("houdt wat er staat en vult alleen het vetpercentage aan", async () => {
    await importWeights(tx, P, [{ date: "2026-06-01", kg: 70, fatPct: null }]); await importWeights(tx, P, [{ date: "2026-06-01", kg: 72, fatPct: 20 }, { date: "2026-06-02", kg: 71, fatPct: null }]);
    expect((await db.select().from(s.bodyWeights).orderBy(s.bodyWeights.localDate)).map((x) => [x.weightKg, x.fatPct])).toEqual([[70, 20], [71, null]]);
  });
});
