import { redirect } from "next/navigation";
import { Card, PageHeader, Section } from "@/components/ui";
import { timeInZone } from "@/lib/domain/dates";
import { foodPlan, portion, type FoodTip } from "@/lib/domain/food-plan";
import { quickFoods } from "@/lib/domain/quick-foods";
import { getContext } from "@/server/context";
import { dayEntries, foodLibrary } from "@/server/nutrition";
import { nutritionDays, sportActivities } from "@/server/queries";

export const metadata = { title: "Voeding" };
const Tip = ({ t, ...p }: { t: FoodTip; "data-testid"?: string }) => <Card {...p}><p className="font-semibold leading-snug">{t.title}</p><p className="mt-1 text-fg-2">{t.text}</p></Card>;
const hourIn = (tz: string) => Number(timeInZone(new Date(), tz).slice(0, 2));

/** Om op te kijken, net als Sportschool en Hardlopen. Toevoegen doe je op Home; oude snelkoppelingen daarvoor komen hier nog langs. */
export default async function Food({ searchParams }: { searchParams: Promise<{ dag?: string; toevoegen?: string }> }) {
  const { dag, toevoegen } = await searchParams, q = new URLSearchParams({ ...(dag && { dag }), ...(toevoegen && { toevoegen }) });
  if (q.size) redirect(`/?${q}`);
  const ctx = await getContext(), [foods, entries, days, activities] = await Promise.all([foodLibrary(ctx.profileId, ctx.settings.quickFoods), dayEntries(ctx.profileId, ctx.today), nutritionDays(ctx), sportActivities(ctx.profileId)]);
  const by = new Map(foods.map((f) => [f.id, f.protein])), portions = quickFoods(ctx.settings.quickFoods, foods).map((x) => portion(x.label, by.get(x.foodId) ?? 0, x.grams));
  const p = foodPlan({ today: ctx.today, hour: hourIn(ctx.tz), protein: entries.reduce((n, e) => n + e.protein, 0), goal: ctx.protein.grams, entries: entries.length, portions, days: days.map((x) => ({ date: x.date, grams: x.protein, goal: x.goal })), activities });
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader back={{ href: "/", label: "Home" }} title="Voeding" />
      <Section title="Vandaag" className="mt-0"><Tip t={p.need} data-testid="nodig" /></Section>
      <Section title="Rond het sporten"><Tip t={p.moment} /></Section>
      <Section title="Tip van de week"><Tip t={p.week} /></Section>
    </div>
  );
}
