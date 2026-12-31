import "server-only";
import { sql } from "drizzle-orm";
import { schema as s, type Tx } from "@/db";
import type { IncomingWeight } from "@/lib/domain/weight-parse";
import { stableId } from "@/lib/uuid";

/** Eén gewicht per dag. Wat er al staat blijft, dus wat je zelf invulde wint. Alleen een ontbrekend vetpercentage komt erbij. */
export async function importWeights(tx: Tx, profileId: string, items: IncomingWeight[]): Promise<number> {
  const days = new Map(items.map((x) => [x.date, x]));
  if (days.size) await tx.insert(s.bodyWeights).values([...days.values()].map((x) => ({ id: stableId(`gewicht:${profileId}:${x.date}`), profileId, localDate: x.date, weightKg: x.kg, fatPct: x.fatPct })))
    .onConflictDoUpdate({ target: [s.bodyWeights.profileId, s.bodyWeights.localDate], set: { fatPct: sql`coalesce(${s.bodyWeights.fatPct}, excluded.fat_pct)` } });
  return days.size;
}
