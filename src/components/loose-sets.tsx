"use client";
import { ChevronLeft, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { cleanName, perHand, type LooseExercise } from "@/lib/domain/loose-sets";
import { addDays } from "@/lib/domain/dates";
import { inputNum, kg, parseNum } from "@/lib/format";
import { addSet, removeSet } from "@/server/actions/training";
import type { LibraryExercise } from "@/server/queries";
import { Choice, Field, Input, NumberInput, Sheet, useAction } from "./client";
import { Button, Card } from "./ui";

type Last = Record<string, { weightKg: number; reps: number }>;
type Pick = { id: string; name: string; hand: boolean };
const line = (x: { reps: number; weightKg: number }, hand: boolean) => (x.weightKg ? `${x.reps} keer ${kg(x.weightKg)}${hand ? " per hand" : ""}` : `${x.reps} keer`);

/** Sets van oefeningen die niet in EGYM zitten. Een set herhalen is één tik, een nieuwe oefening gaat via het formulier. */
export function LooseSets({ today, mine, last, library }: { today: string; mine: LooseExercise[]; last: Last; library: LibraryExercise[] }) {
  const [open, setOpen] = useState(false), [pick, setPick] = useState<Pick | null>(null), add = useAction(addSet), del = useAction(removeSet, { success: "Set weggehaald" });
  const start = (p: Pick | null) => { setPick(p); setOpen(true); };
  return (
    <Card className="mb-4" data-testid="losse-sets">
      <div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Zelf toevoegen</h2><p className="text-sm text-fg-2">Oefeningen buiten EGYM</p></div><Button onClick={() => start(null)}><Plus />Set</Button></div>
      {mine.length > 0 && <ul className="mt-2 divide-y border-t">{mine.map((m) => (
        <li key={m.exerciseId} className="py-2 last:pb-0">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => start({ id: m.exerciseId, name: m.name, hand: m.perHand })} className="min-h-11 min-w-0 flex-1 text-left"><span className="block font-medium">{m.name}</span><span className="block text-sm text-fg-2">{line(m, m.perHand)}</span></button>
            <Button size="icon" disabled={add.pending} aria-label={`Nog een set ${m.name}, ${line(m, m.perHand)}`} onClick={() => add.run({ exerciseId: m.exerciseId, date: today, weightKg: m.weightKg, reps: m.reps }, (d) => { toast.success(`${m.name}, ${line(m, m.perHand)}`, { action: { label: "Ongedaan maken", onClick: () => del.run({ id: d.id }) } }); })}><Plus /></Button>
          </div>
          {m.today.length > 0 && <div className="mt-1 flex flex-wrap items-center gap-2 text-sm"><span className="text-fg-2">Vandaag</span>{m.today.map((s) => <button key={s.id} type="button" disabled={del.pending} aria-label={`Haal ${line(s, m.perHand)} weg`} onClick={() => del.run({ id: s.id })} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-raised px-2.5">{s.weightKg ? `${s.reps} × ${kg(s.weightKg)}` : `${s.reps} ×`}<X className="size-3.5 text-fg-3" /></button>)}</div>}
        </li>))}</ul>}
      <Sheet open={open} onOpenChange={setOpen} title={pick ? pick.name : "Welke oefening"}>
        {pick ? <SetForm key={pick.id} pick={pick} today={today} last={last[pick.id]} back={() => setPick(null)} done={() => setOpen(false)} /> : <PickExercise library={library} onPick={(e) => setPick({ id: e.id, name: cleanName(e.name), hand: perHand(e.equipment) })} />}
      </Sheet>
    </Card>
  );
}

function PickExercise({ library, onPick }: { library: LibraryExercise[]; onPick: (e: LibraryExercise) => void }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => { const words = q.toLowerCase().split(/\s+/).filter(Boolean); return library.filter((e) => !e.slug.startsWith("commit-") && words.every((w) => `${e.name} ${e.equipment}`.toLowerCase().includes(w))); }, [q, library]);
  return (
    <div className="min-h-[22rem]">
      <div className="relative mb-2"><Search className="pointer-events-none absolute left-3 top-3 size-5 text-fg-3" strokeWidth={1.75} /><Input aria-label="Oefening zoeken" placeholder="Zoeken, bijvoorbeeld shoulder press" value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" /></div>
      <ul className="-mx-2">{list.map((e) => <li key={e.id}><button type="button" onClick={() => onPick(e)} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-2 text-left hover:bg-raised"><span className="font-medium">{cleanName(e.name)}</span><span className="shrink-0 text-sm text-fg-2">{e.equipment}</span></button></li>)}</ul>
      {!list.length && <p className="py-6 text-center text-fg-2">Geen oefening gevonden. Probeer de Engelse naam, zoals row, curl of press.</p>}
    </div>
  );
}

function SetForm({ pick, today, last, back, done }: { pick: Pick; today: string; last?: { weightKg: number; reps: number }; back: () => void; done: () => void }) {
  const [reps, setReps] = useState(inputNum(last?.reps ?? 10)), [weight, setWeight] = useState(last ? inputNum(last.weightKg) : ""), [date, setDate] = useState(today), a = useAction(addSet, { success: "Set toegevoegd", done }), r = parseNum(reps), w = parseNum(weight || "0");
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (r && w !== null) a.run({ exerciseId: pick.id, date, weightKg: w, reps: r }); }}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Herhalingen">{(id) => <NumberInput id={id} inputMode="numeric" value={reps} onFocus={(e) => e.target.select()} onChange={(e) => setReps(e.target.value)} />}</Field>
        <Field label={pick.hand ? "Gewicht per hand" : "Gewicht in totaal"}>{(id) => <NumberInput id={id} unit="kg" value={weight} onFocus={(e) => e.target.select()} onChange={(e) => setWeight(e.target.value)} />}</Field>
      </div>
      {pick.hand && w ? <p className="text-sm text-fg-2">Samen is dat {kg(w * 2)}.</p> : null}
      <Choice label="Dag" value={date} onChange={setDate} options={[{ value: today, label: "Vandaag" }, { value: addDays(today, -1), label: "Gisteren" }]} />
      <div className="grid grid-cols-[auto_1fr] gap-2"><Button onClick={back} aria-label="Andere oefening"><ChevronLeft />Terug</Button><Button type="submit" variant="primary" disabled={a.pending || !r || w === null}>Set toevoegen</Button></div>
    </form>
  );
}
