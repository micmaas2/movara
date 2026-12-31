"use client";
import { useState } from "react";
import { inputNum, parseNum } from "@/lib/format";
import { saveVisceralGoal } from "@/server/actions/settings";
import { Field, NumberInput, Sheet, useAction } from "./client";
import { Button } from "./ui";

export function VisceralGoal({ value }: { value: number | null }) {
  const [open, setOpen] = useState(false);
  return <Sheet open={open} onOpenChange={setOpen} title="Doel voor visceraal vet" trigger={<Button className="mt-3 w-full">{value ? "Doel aanpassen" : "Doel kiezen"}</Button>}><Form value={value} close={() => setOpen(false)} /></Sheet>;
}
function Form({ value, close }: { value: number | null; close: () => void }) {
  const [v, set] = useState(inputNum(value ?? undefined)), a = useAction(saveVisceralGoal, { success: "Doel bijgewerkt", done: close });
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); a.run({ target: parseNum(v) }); }}>
      <Field label="Niveau" hint="Op de schaal van je meting in de gym.">{(id) => <NumberInput id={id} value={v} onChange={(e) => set(e.target.value)} autoFocus />}</Field>
      <Button type="submit" variant="primary" className="w-full" disabled={a.pending || parseNum(v) === null}>Opslaan</Button>
      {value !== null && <Button variant="ghost" className="w-full" disabled={a.pending} onClick={() => a.run({ target: null })}>Geen doel</Button>}
    </form>
  );
}
