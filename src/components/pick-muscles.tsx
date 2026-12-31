"use client";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { emphasisText } from "@/lib/domain/strength";
import { MUSCLE_IDS, MUSCLE_LABEL, type MuscleId } from "@/lib/domain/types";
import { saveEmphasis } from "@/server/actions/settings";
import { Sheet, useAction } from "./client";
import { Button } from "./ui";

/** Waar de nadruk ligt: die spieren krijgen twee sets per training en staan als eerste bij de coach. */
export function PickMuscles({ value }: { value: MuscleId[] | null }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen} title="Waar leg je de nadruk op?" trigger={<button type="button" data-testid="nadruk" className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-left hover:bg-raised"><span><span className="block text-sm text-fg-2">Nadruk op je</span><span className="font-semibold">{emphasisText(value)}</span></span><Pencil aria-hidden className="size-4 shrink-0 text-fg-3" strokeWidth={1.75} /></button>}>
      <Form value={value} close={() => setOpen(false)} />
    </Sheet>
  );
}
function Form({ value, close }: { value: MuscleId[] | null; close: () => void }) {
  const [on, set] = useState<MuscleId[]>(value ?? []), a = useAction(saveEmphasis, { success: "Nadruk bijgewerkt", done: close }), full = on.length >= 5;
  return (
    <div className="space-y-4">
      <p className="text-fg-2">Kies een tot vijf spieren. Die krijgen twee sets per training, de rest één.</p>
      <div role="group" aria-label="Spieren" className="grid grid-cols-2 gap-2">{MUSCLE_IDS.map((m) => { const x = on.includes(m); return <button key={m} type="button" aria-pressed={x} disabled={!x && full} onClick={() => set(x ? on.filter((y) => y !== m) : [...on, m])} className={cn("h-11 rounded-[10px] border font-medium disabled:opacity-50", x && "border-fg bg-fg text-bg")}>{MUSCLE_LABEL[m]}</button>; })}</div>
      <Button variant="primary" className="w-full" disabled={a.pending || !on.length} onClick={() => a.run({ muscles: on })}>Opslaan</Button>
      {value && <Button variant="ghost" className="w-full" disabled={a.pending} onClick={() => a.run({ muscles: [] })}>Terug naar armen en schouders</Button>}
    </div>
  );
}
