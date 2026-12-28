import { redirect } from "next/navigation";
import { Dumbbell, Lightbulb } from "lucide-react";
import { FoodNeed } from "@/components/food-need";
import { TipLine } from "@/components/plan";
import { PageHeader } from "@/components/ui";
import { timeInZone } from "@/lib/domain/dates";
import { dinnerAhead, foodPlan, portion } from "@/lib/domain/food-plan";
import { quickFoods } from "@/lib/domain/quick-foods";
import { getContext } from "@/server/context";
import { dayEntries, foodLibrary } from "@/server/nutrition";
import { nutritionDays, sportActivities } from "@/server/queries";

export const metadata = { title: "Voeding" };
const hourIn = (tz: string) => Number(timeInZone(new Date(), tz).slice(0, 2));

/** Om op te kijken, net als Gym en Hardlopen. Toevoegen doe je op Home; oude snelkoppelingen daarvoor komen hier nog langs. */
export default async function Food({ searchParams }: { searchParams: Promise<{ dag?: string; toevoegen?: string }> }) {
  const { dag, toevoegen } = await searchParams, q = new URLSearchParams({ ...(dag && { dag }), ...(toevoegen && { toevoegen }) });
  if (q.size) redirect(`/?${q}`);
  const ctx = await getContext(), [foods, entries, days, activities] = await Promise.all([foodLibrary(ctx.profileId, ctx.settings.quickFoods), dayEntries(ctx.profileId, ctx.today), nutritionDays(ctx), sportActivities(ctx.profileId)]);
  const by = new Map(foods.map((f) => [f.id, f.protein])), portions = quickFoods(ctx.settings.quickFoods, foods).map((x) => portion(x.label, by.get(x.foodId) ?? 0, x.grams));
  const hour = hourIn(ctx.tz), p = foodPlan({ today: ctx.today, hour, dinner: dinnerAhead(entries.map((e) => e.name), hour), protein: entries.reduce((n, e) => n + e.protein, 0), goal: ctx.protein.grams, entries: entries.length, portions, days: days.map((x) => ({ date: x.date, grams: x.protein, goal: x.goal })), activities });
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: "/", label: "Home" }} title="Voeding" />
      <FoodNeed n={p.need} />
      <div className="mt-3 space-y-2"><TipLine icon={Dumbbell} t={{ ...p.moment, why: p.moment.text }} /><TipLine icon={Lightbulb} t={{ ...p.week, why: p.week.text }} /></div>
    </div>
  );
}
