import { ChevronDown } from "lucide-react";
import type { SportTip } from "@/lib/domain/sport-tip";
import { TipMachines } from "./machine-picture";
import { Card, Rows } from "./ui";

export const TipText = ({ t }: { t: SportTip }) => <><p className="font-semibold leading-snug">{t.title}</p><p className="mt-1 text-fg-2">{t.why}</p><p className="mt-1 font-medium">{t.step}</p><TipMachines slugs={t.machines} /></>;
export const TipList = ({ tips }: { tips: SportTip[] }) => <Card><ul className="space-y-4">{tips.map((t) => <li key={t.key}><TipText t={t} /></li>)}</ul></Card>;
/** Alleen de titels. Een tik klapt de uitleg open. */
export const TipRows = ({ tips }: { tips: SportTip[] }) => <Rows>{tips.map((t) => <details key={t.key} className="group"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-medium [&::-webkit-details-marker]:hidden">{t.title}<ChevronDown aria-hidden strokeWidth={1.75} className="size-4 shrink-0 text-fg-3 group-open:rotate-180" /></summary><div className="px-4 pb-3"><p className="text-fg-2">{t.why}</p><p className="mt-1">{t.step}</p><TipMachines slugs={t.machines} /></div></details>)}</Rows>;
