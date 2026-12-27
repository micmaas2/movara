"use client";
import Link from "next/link";
import { useState } from "react";
import { cardioWord, type Attention, type CardioSource } from "@/lib/domain/muscle-attention";
import type { StrengthTrend } from "@/lib/domain/strength-tests";
import { MUSCLE_LABEL } from "@/lib/domain/types";
import { cn } from "@/lib/cn";
import { dateShort, dec, duration } from "@/lib/format";
import { BodyMap } from "./body-map";
import { Choice } from "./client";
import { SportIcon } from "./icons";
import { StrengthTrends } from "./strength-trends";
import { Card, LinkButton } from "./ui";

export type Tab = "cardio" | "strength";
const EMPTY = {
  cardio: { text: "In de laatste vier weken staat er nog geen cardio.", href: "/activiteiten/nieuw", label: "Activiteit toevoegen" },
  strength: { text: "In de laatste vier weken staan er nog geen sets. Die komen binnen via COMMIT.", href: "/instellingen/integraties", label: "COMMIT koppelen" },
};
export const skippedText = (tab: Tab, n: number) => tab === "strength" ? `${n} ${n === 1 ? "krachttraining" : "krachttrainingen"} zonder sets ${n === 1 ? "telt" : "tellen"} niet mee.` : `${n} ${n === 1 ? "activiteit is" : "activiteiten zijn"} niet aan spieren toe te wijzen.`;
export const amount = (tab: Tab, m: { value: number; level: number }) => tab === "cardio" ? cardioWord(m.level) : !m.value ? "–" : `${dec(m.value)} ${m.value === 1 ? "set" : "sets"}`;

/** Het spierfiguur met daaronder per spiergroep hoeveel aandacht die kreeg, voor cardio en kracht apart. */
export function MuscleAttention({ trends, sources, ...p }: Record<Tab, Attention> & { trends: StrengthTrend[]; sources: CardioSource[] }) {
  const [tab, setTab] = useState<Tab>(trends.length || (!p.cardio.counted && p.strength.counted) ? "strength" : "cardio"), d = p[tab], e = EMPTY[tab], cardio = tab === "cardio", used = cardio ? d.muscles.filter((m) => m.value) : d.muscles, unused = d.muscles.filter((m) => !m.value), counted = sources.filter((s) => s.muscles.length);
  return (
    <div className="mx-auto max-w-xl">
      <BodyMap className="mx-auto max-w-[22rem]" label={`Aandacht per spiergroep, ${tab === "cardio" ? "cardio" : "kracht"}`} level={Object.fromEntries(d.muscles.map((m) => [m.id, m.level]))} />
      <Choice label="Soort training" className="my-5" value={tab} onChange={setTab} options={[{ value: "cardio", label: "Cardio" }, { value: "strength", label: "Kracht" }]} />
      {tab === "strength" && trends.length > 0 && <StrengthTrends items={trends} />}
      {cardio && sources.length > 0 && <Card className="mb-4">
        <h2 className="leading-snug">Je cardio</h2><p className="text-sm text-fg-2">Laatste vier weken. Hier komt het figuur vandaan.</p>
        <ul className="mt-2 divide-y">{sources.map((s) => <li key={s.id}><Link href={`/activiteiten?dag=${s.last}`} className="flex min-h-14 items-center gap-3 py-2"><SportIcon icon={s.icon} category={s.category} /><span className="min-w-0 flex-1"><span className="block font-medium">{s.name}</span><span className="block text-sm text-fg-2">{s.count}×, laatst op {dateShort(s.last)}{!s.muscles.length && ". Niet aan spieren toe te wijzen"}</span></span><span className="figure">{duration(s.seconds)}</span></Link></li>)}</ul>
      </Card>}
      {d.counted ? <Card>
        {cardio && <div className="mb-4"><h2 className="leading-snug">Welke spieren deden mee</h2><p className="text-sm text-fg-2">Geschat uit de sporten hierboven</p></div>}
        <ul className="space-y-3">{used.map((m) => <li key={m.id} className="grid grid-cols-[6.5rem_1fr_5rem] items-center gap-x-3"><span className="font-medium">{MUSCLE_LABEL[m.id]}</span><span aria-hidden className="h-2.5 overflow-hidden rounded-[4px] bg-track"><span className="block h-full rounded-[4px] bg-accent" style={{ width: `${m.level * 100}%` }} /></span><span className={cn("text-right", cardio ? "text-fg-2" : "figure")}>{amount(tab, m)}</span>{cardio && counted.length > 1 && <span className="col-span-3 text-2xs text-fg-3">{counted.filter((s) => s.muscles.includes(m.id)).map((s, i) => (i ? s.name.toLowerCase() : s.name)).join(", ")}</span>}</li>)}</ul>
        <p className="mt-4 text-2xs text-fg-3">{cardio ? <>{unused.length > 0 && `Niet of nauwelijks: ${unused.map((m) => MUSCLE_LABEL[m.id].toLowerCase()).join(", ")}. `}Een langer balkje betekent dat die spier meer werk deed dan de andere.</> : <>Laatste vier weken. Een set telt half voor spieren die meehelpen.{d.skipped > 0 && ` ${skippedText(tab, d.skipped)}`}</>}</p>
      </Card> : <div className="rounded-2xl border border-dashed border-line-strong px-5 py-8 text-center text-fg-2"><p>{cardio && d.skipped > 0 ? "Van deze sporten is niet te zeggen welke spieren meededen." : e.text}{!cardio && d.skipped > 0 && ` ${skippedText(tab, d.skipped)}`}</p><LinkButton href={e.href} className="mt-4">{e.label}</LinkButton></div>}
    </div>
  );
}
