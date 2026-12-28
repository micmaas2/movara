"use client";
import { MoonStar, Scale as ScaleIcon, Trash2 } from "lucide-react";
import { useState } from "react";
import { deleteWeight } from "@/server/actions/body";
import { Sheet, useAction } from "./client";
import { RecoveryForm, WeightForm } from "./forms/body-forms";
import { Button } from "./ui";

/** Gewicht invullen, met een eigen knop. */
export function WeighButton({ today, weight }: { today: string; weight: string }) {
  const [open, set] = useState(false);
  return <Sheet open={open} onOpenChange={set} title="Gewicht vastleggen" trigger={<Button><ScaleIcon />Wegen</Button>}><WeightForm today={today} initial={weight} done={() => set(false)} /></Sheet>;
}
export function BodyActions({ today, weight }: { today: string; weight: string }) {
  const [open, set] = useState(false);
  return (
    <div className="mb-3 grid grid-cols-2 gap-2">
      <WeighButton today={today} weight={weight} />
      <Sheet open={open} onOpenChange={set} title="Slaap en herstel" description="Alles is optioneel. Vul in wat je weet." trigger={<Button><MoonStar />Slaap</Button>}><RecoveryForm today={today} done={() => set(false)} /></Sheet>
    </div>
  );
}
export function DeleteWeight({ id }: { id: string }) { const a = useAction(deleteWeight, { success: "Meting verwijderd" }); return <Button variant="ghost" size="icon" aria-label="Meting verwijderen" disabled={a.pending} onClick={() => a.run({ id })}><Trash2 /></Button>; }
