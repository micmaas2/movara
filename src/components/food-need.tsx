import type { Need } from "@/lib/domain/food-plan";
import { dec } from "@/lib/format";
import { Ring } from "./report";
import { Explain } from "./timeline";
import { Card } from "./ui";

/** Hoeveel eiwit er nog bij mag, en waarmee dat nu kan. */
export function FoodNeed({ n }: { n: Need }) {
  const done = Math.round(n.share * 100), dinner = n.left ? Math.round(((100 - done) * n.dinner) / n.left) : 0;
  return (
    <Card data-testid="nodig" className="flex items-start gap-5">
      <Ring label={`${done}% van je eiwitdoel is binnen${dinner ? `, je avondeten is ongeveer ${dinner}%` : ""}`} parts={[{ size: done, color: "var(--good)" }, { size: dinner, color: "color-mix(in oklab, var(--good) 35%, var(--track))" }, { size: 100 - done - dinner, color: "var(--track)" }]}><span className="figure text-[1.75rem] leading-none">{n.left}</span><span className="mt-0.5 text-2xs text-fg-2">gram nog</span></Ring>
      <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h2 className="leading-snug">{n.title}</h2><Explain title={n.title}><p className="text-fg-2">{n.text}</p></Explain></div>
        {n.part !== null && <p className="text-sm text-fg-2">{n.part < n.left ? `Neem nu ongeveer ${n.part} gram` : "Dat kan met"}{n.part < n.left && n.picks.length > 0 && ", zoals"}</p>}
        {n.picks.length > 0 && <ul className="mt-2 flex flex-wrap gap-1.5">{n.picks.map((x) => <li key={x.label} className="rounded-[10px] bg-raised px-2.5 py-1.5 text-sm font-medium">{x.times > 1 && `${x.times}× `}{x.label} <span className="figure text-fg-2">{dec(x.protein * x.times, 0)} g</span></li>)}</ul>}</div>
    </Card>
  );
}
