"use client";
import Link from "next/link";
import { useState } from "react";
import type { SportTip as Tip } from "@/lib/domain/sport-tip";
import { TipMachines } from "./machine-picture";
import { Button, Card, More } from "./ui";

export function SportTip({ tips }: { tips: Tip[] }) {
  const [n, setN] = useState(0), tip = tips[n % tips.length];
  return (
    <Card>
      <div className="mb-1 flex items-start justify-between"><h2 className="text-sm font-medium text-fg-2">{tip.key.startsWith("won:") ? "Tip gelukt" : "Sporttip"}</h2><More href="/coach">Vraag de coach</More></div>
      <Link href={tip.href} data-testid="tip" className="block" aria-live="polite"><span className="block text-lg font-semibold leading-snug">{tip.title}</span><span className="mt-1 block text-fg-2">{tip.why}</span><span className="mt-2 block font-medium">{tip.step}</span></Link>
      <TipMachines slugs={tip.machines} />
      {tips.length > 1 && <Button variant="ghost" size="sm" className="-mb-2 -ml-3 mt-2" onClick={() => setN(n + 1)}>Andere tip</Button>}
    </Card>
  );
}
