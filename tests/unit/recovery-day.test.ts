import { describe, expect, it } from "vitest";
import { addDays } from "@/lib/domain/dates";
import { batteryDays, compare, levelAt, recoveryView, sleepScore, type WatchDay } from "@/lib/domain/recovery-day";
import { toWatch } from "@/lib/domain/watch-parse";

const T = "2026-06-30", t = (d: string, h: number) => Date.parse(`${d}T00:00:00Z`) + h * 3_600_000;
/** Slaap van 22:00 tot 06:00, van 32 naar 80, en daarna in 16 uur terug naar 32. */
const day = (date: string, x: Partial<WatchDay> = {}): WatchDay => ({ date, deepMin: 90, lightMin: 260, remMin: 100, awakeMin: 10, sleepStart: t(date, -2), sleepEnd: t(date, 6), breaths: 14, stress: 30, stressHighMin: 20, battery: [[t(date, 6), 80], [t(date, 22), 32]], ...x });
const days = (n: number, x: (i: number) => Partial<WatchDay> = () => ({})) => Array.from({ length: n }, (_, i) => day(addDays(T, -i), x(i)));
const input = (watch: WatchDay[], hr = (i: number) => (i ? 50 : 50)) => ({ today: T, watch, sleep: watch.map((w) => ({ date: w.date, minutes: 450 })), recovery: watch.map((w, i) => ({ date: w.date, restingHr: hr(i) })) });

describe("herstel van het horloge", () => {
  it("rekent uit hoe snel je oplaadt en verbruikt", () => {
    const r = batteryDays(days(4)).sort((a, b) => a.date.localeCompare(b.date));
    expect(r.at(-1)).toEqual({ date: T, wake: 80, charge: 6, drain: null });
    expect(r.at(-2)).toEqual({ date: addDays(T, -1), wake: 80, charge: 6, drain: 3 });
  });
  it("raadt geen stand buiten de punten of over een groot gat", () => {
    expect(levelAt([[t(T, 0), 20], [t(T, 10), 70]], t(T, 5))).toBe(45);
    expect(levelAt([[t(T, 0), 20], [t(T, 10), 70]], t(T, 11))).toBeNull(); expect(levelAt([[t(T, 1), 20]], t(T, 0))).toBeNull();
    expect(levelAt([[t(T, 0), 20], [t(T, 20), 70]], t(T, 5))).toBeNull();
  });
  it("schat een slaapscore, en niet zonder slaapfasen", () => {
    expect(sleepScore(540, { deepMin: 135, remMin: 146, awakeMin: 0 })).toBe(100); expect(sleepScore(480, { deepMin: 96, remMin: 104, awakeMin: 6 })).toBe(82); expect(sleepScore(240, { deepMin: 0, remMin: 0, awakeMin: 90 })).toBe(0);
    expect(sleepScore(450, { deepMin: null, remMin: 90, awakeMin: 10 })).toBeNull();
  });
  it("vergelijkt met je eigen zes weken en slaat niet aan op een klein verschil", () => {
    const pts = (now: number) => [...Array.from({ length: 30 }, (_, i) => ({ date: addDays(T, i - 30), value: 50 })), { date: T, value: now }];
    expect(compare("rust", pts(51), T).state).toBe("normaal"); expect(compare("rust", pts(55), T)).toMatchObject({ state: "minder", usual: 50 }); expect(compare("rust", pts(45), T).state).toBe("goed"); expect(compare("opladen", pts(45), T).state).toBe("minder");
    expect(compare("rust", pts(55).slice(-10), T)).toMatchObject({ state: null, usual: null });
  });
  it("geeft pas bij twee ongunstige metingen het advies om het rustig te houden", () => {
    expect(recoveryView(input(days(30)))!.verdict.title).toBe("Zoals normaal");
    const one = recoveryView(input(days(30), (i) => (i ? 50 : 58)))!; expect(one.verdict).toMatchObject({ state: "normaal", text: "Alleen je rusthartslag is ongunstiger dan je gewend bent." });
    const two = recoveryView(input(days(30, (i) => (i === 1 ? { stress: 50 } : {})), (i) => (i ? 50 : 58)))!;
    expect(two.verdict).toMatchObject({ state: "minder", text: "Je rusthartslag en je stress van gisteren zijn ongunstiger dan je gewend bent. Houd het vandaag rustig." });
    expect(recoveryView(input(days(5)))!.verdict.state).toBeNull(); expect(recoveryView(input([]))).toBeNull();
  });
  it("leest nachten en dagen van Garmin, en laat onzin weg", () => {
    const night = { calendarDate: T, sleepTimeSeconds: 27_000, deepSleepSeconds: 5400, lightSleepSeconds: 15_600, remSleepSeconds: 6000, awakeSleepSeconds: 600, averageRespirationValue: 14.04, sleepStartTimestampGMT: t(T, -2), sleepEndTimestampGMT: t(T, 6) };
    expect(toWatch([night, { calendarDate: T }], { [T]: { stress: -2, stressHigh: 12, battery: [[t(T, 22), 30], [t(T, 6), 80], [t(T, 7), null]] }, raar: { stress: 3 } })).toEqual([{ date: T, deepMin: 90, lightMin: 260, remMin: 100, awakeMin: 10, sleepStart: t(T, -2), sleepEnd: t(T, 6), breaths: 14, stress: null, stressHighMin: 12, battery: [[t(T, 6), 80], [t(T, 22), 30]] }]);
  });
});
