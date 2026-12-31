import "server-only";
import { sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import type { WatchDay } from "@/lib/domain/recovery-day";

/** Zet de dagen van het horloge klaar. Een dag kan later nog aangevuld worden, dus de nieuwste waarde wint en een lege laat de oude staan. */
export async function importWatch(tx: never, profileId: string, days: WatchDay[]): Promise<number> {
  const keep = (c: string) => sql.raw(`coalesce(excluded.${c}, watch_days.${c})`), t = tx as typeof db;
  for (let i = 0; i < days.length; i += 200) await t.insert(s.watchDays).values(days.slice(i, i + 200).map(({ date, ...x }) => ({ profileId, localDate: date, ...x }))).onConflictDoUpdate({
    target: [s.watchDays.profileId, s.watchDays.localDate],
    set: { deepMin: keep("deep_min"), lightMin: keep("light_min"), remMin: keep("rem_min"), awakeMin: keep("awake_min"), sleepStart: keep("sleep_start"), sleepEnd: keep("sleep_end"), breaths: keep("breaths"), stress: keep("stress"), stressHighMin: keep("stress_high_min"), battery: keep("battery") },
  });
  return days.length;
}
