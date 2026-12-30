import { redirect } from "next/navigation";
import { Dumbbell } from "lucide-react";
import { FoodNeed, FoodPatternCard } from "@/components/food-need";
import { TipLine } from "@/components/plan";
import { PageHeader } from "@/components/ui";
import { addDays, timeInZone } from "@/lib/domain/dates";
import { foodPatterns } from "@/lib/domain/food-patterns";
import { dayProtein, dinnerAhead, foodPlan, hasDinner, portion } from "@/lib/domain/food-plan";
import { quickFoods } from "@/lib/domain/quick-foods";
import { getContext } from "@/server/context";
import { dayEntries, entriesSince, foodLibrary } from "@/server/nutrition";
import { nutritionDays, sportActivities } from "@/server/queries";

export const metadata = { title: "Voeding" };
const hourIn = (tz: string) => Number(timeInZone(new Date(), tz).slice(0, 2));

/** Om op te kijken, net als Gym en Hardlopen. Toevoegen doe je op Home; oude snelkoppelingen daarvoor komen hier nog langs. */
export default async function Food({ searchParams }: { searchParams: Promise<{ dag?: string; toevoegen?: string }> }) {
  const { dag, toevoegen } = await searchParams, q = new URLSearchParams({ ...(dag && { dag }), ...(toevoegen && { toevoegen }) });
  if (q.size) redirect(`/?${q}`);
  const ctx = await getContext(), [foods, entries, days, eaten, activities] = await Promise.all([foodLibrary(ctx.profileId, ctx.settings.quickFoods), dayEntries(ctx.profileId, ctx.today), nutritionDays(ctx), entriesSince(ctx.profileId, addDays(ctx.today, -42)), sportActivities(ctx.profileId)]);
  const by = new Map(foods.map((f) => [f.id, f.protein])), portions = quickFoods(ctx.settings.quickFoods, foods).map((x) => ({ ...portion(x.label, by.get(x.foodId) ?? 0, x.grams), foodId: x.foodId }));
  const hour = hourIn(ctx.tz), p = foodPlan({ today: ctx.today, hour, dinner: dinnerAhead(hasDinner(entries, ctx.today, ctx.tz), hour), protein: dayProtein(entries), goal: ctx.protein.grams, entries: entries.length, portions, activities });
  const patterns = foodPatterns({ today: ctx.today, sport: new Set(activities.map((a) => a.date)), portions, days: days.map((d) => { const items = eaten.filter((e) => e.date === d.date); return { date: d.date, goal: d.goal, items, dinner: hasDinner(items, d.date, ctx.tz) }; }) });
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: "/", label: "Home" }} title="Voeding" />
      <FoodNeed n={p.need} />
      {p.moment && <div className="mt-3"><TipLine icon={Dumbbell} t={{ ...p.moment, why: p.moment.text }} /></div>}
      {patterns.length > 0 && <section className="mt-6"><h2 className="mb-3 text-lg">Wat opvalt</h2><div className="space-y-3">{patterns.map((x) => <FoodPatternCard key={x.key} p={x} />)}</div></section>}
    </div>
  );
}
