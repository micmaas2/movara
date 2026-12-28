import Link from "next/link";
import type { DayTip as Tip } from "@/lib/domain/day-tip";
import { Card, More } from "./ui";

/** Vaste hoogte, wat er ook in staat: zo blijft voeding eronder op dezelfde plek. */
export const DayTip = ({ tip }: { tip: Tip }) => (
  <Card className="mb-4 py-3 sm:py-3">
    <div className="flex items-start justify-between"><h2 className="text-sm font-medium text-fg-2">{tip.key === "won" ? "Tip gelukt" : "Vandaag"}</h2><More href="/coach">Vraag de coach</More></div>
    <Link href={tip.href} data-testid="tip" className="block h-[4.75rem] overflow-hidden"><span className="block truncate text-lg font-semibold leading-7">{tip.title}</span><span className="line-clamp-2 leading-6 text-fg-2">{tip.text}</span></Link>
  </Card>
);
