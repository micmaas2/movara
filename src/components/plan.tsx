import type { SportTip } from "@/lib/domain/sport-tip";
import { TipMachines } from "./machine-picture";
import { Card } from "./ui";

export const TipText = ({ t }: { t: SportTip }) => <><p className="font-semibold leading-snug">{t.title}</p><p className="mt-1 text-fg-2">{t.why}</p><p className="mt-1 font-medium">{t.step}</p><TipMachines slugs={t.machines} /></>;
export const TipList = ({ tips }: { tips: SportTip[] }) => <Card><ul className="space-y-4">{tips.map((t) => <li key={t.key}><TipText t={t} /></li>)}</ul></Card>;
