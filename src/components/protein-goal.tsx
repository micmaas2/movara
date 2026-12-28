"use client";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { proteinGoal } from "@/lib/domain/body";
import type { Goal } from "@/lib/domain/types";
import { dec, inputNum, parseNum } from "@/lib/format";
import { saveProteinWeight } from "@/server/actions/body";
import { Field, NumberInput, Sheet, useAction } from "./client";
import { Button } from "./ui";

type Props = { from: number; to: number; weight: number | null; goal: Goal; perKg: number | null; manual: number | null };

/** De balk op Home: groen zodra je in de range zit. Het lichtgroene stuk is de range, het streepje het begin ervan. */
export function ProteinBar({ value, from, to }: { value: number; from: number; to: number }) {
  const scale = Math.max(to, value) || 1, at = (n: number) => `${Math.min(100, (n / scale) * 100)}%`, done = value >= from;
  return (
    <div role="progressbar" aria-label={`Eiwit, goed van ${from} tot ${to} gram`} aria-valuemin={0} aria-valuemax={Math.round(scale)} aria-valuenow={Math.round(value)} className="relative mb-4 h-3">
      <div className="absolute inset-0 overflow-hidden rounded-[4px] bg-track"><span className="absolute inset-y-0" style={{ left: at(from), width: `calc(${at(to)} - ${at(from)})`, background: "color-mix(in oklab, var(--good) 35%, var(--track))" }} /><span className="absolute inset-y-0 left-0 rounded-r-[4px]" style={{ width: at(value), background: done ? "var(--good)" : "var(--accent)" }} /></div>
      <span aria-hidden className={cn("absolute -inset-y-1 w-[3px] rounded-full", done ? "bg-fg" : "bg-fg-3")} style={{ left: at(from) }} />
    </div>
  );
}

/** Het eiwitdoel op Home. Een tik opent een venster waarin je gewicht meteen een doel wordt. */
export function ProteinGoal(p: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="ml-1.5 text-left text-fg-2 underline decoration-line-strong underline-offset-4">van {p.from} tot {p.to} g eiwit</button>
      {!p.weight && !p.manual && <button type="button" onClick={() => setOpen(true)} className="mt-2 block text-sm font-medium underline underline-offset-4">Bereken met je gewicht</button>}
      <Sheet open={open} onOpenChange={setOpen} title="Je eiwitdoel"><Form {...p} done={() => setOpen(false)} /></Sheet>
    </>
  );
}

function Form({ weight, goal, perKg, manual, done }: Props & { done: () => void }) {
  const [text, setText] = useState(inputNum(weight)), a = useAction(saveProteinWeight, { success: "Eiwitdoel bijgewerkt", done });
  const n = parseNum(text), kg = n !== null && n >= 25 && n <= 350 ? n : null, r = proteinGoal({ mode: "auto", manualG: null, perKg, goal, weightKg: kg });
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (kg !== null) a.run({ kg }); }}>
      <Field label="Gewicht">{(id) => <NumberInput id={id} unit="kg" value={text} onChange={(e) => setText(e.target.value)} onFocus={(e) => e.target.select()} autoFocus />}</Field>
      <div aria-live="polite" className="rounded-xl bg-raised px-4 py-3">
        {kg === null ? <p className="text-fg-2">Vul je gewicht in, dan zie je hier hoeveel eiwit je per dag nodig hebt.</p> : <>
          <p><span className="figure text-2xl">{r.grams} tot {r.top} g</span> <span className="text-fg-2">eiwit per dag</span></p>
          <p className="mt-1 text-sm text-fg-2">{dec(kg)} kg × {dec(r.fromPerKg)} tot {dec(r.perKg)} g per kilo, afgerond op 5 g.</p>
        </>}
      </div>
      {manual !== null && <p className="text-sm text-fg-2">Nu staat de bovenkant vast op {manual} g. Na opslaan volgt het je gewicht.</p>}
      <Button type="submit" variant="primary" className="w-full" disabled={a.pending || kg === null || (kg === weight && manual === null)}>Opslaan</Button>
      <p className="text-sm text-fg-3">Je gewicht komt ook bij Analyse te staan. <Link href="/instellingen#eiwit" className="underline underline-offset-4">Gram per kilo aanpassen</Link></p>
    </form>
  );
}
