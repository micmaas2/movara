import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { dayInZone, timeInZone } from "@/lib/domain/dates";
import { cn } from "@/lib/cn";
import { dateShort } from "@/lib/format";
import { fetchNow, useSync } from "./sync";

export const fetchWithToast = () => void fetchNow().then((t) => toast.success(t), (e) => toast.error(e instanceof Error ? e.message : "Ophalen is niet gelukt."));
/** Dag en tijd van de laatste keer ophalen, met een stip: groen is vandaag, rood is langer geleden. Tikken haalt nu op. Zelfde vorm als in Buitenkansje. */
export function Updated({ today, tz }: { today: string; tz: string }) {
  const { fetched, asking } = useSync();
  if (!fetched) return null;
  const at = new Date(fetched), day = dayInZone(at, tz), time = timeInZone(at, tz), now = day === today;
  return (
    <button type="button" data-testid="ververst" disabled={asking} onClick={fetchWithToast} aria-label={`${asking ? "Bezig met ophalen" : "Nu ophalen"}. Ververst op ${dateShort(day)} om ${time}${now ? ", vandaag" : ", niet vandaag"}`} className="flex min-h-11 items-center gap-2 rounded-lg px-1.5 text-2xs leading-tight tabular-nums text-fg-2 hover:bg-raised">
      <span className="flex flex-col items-end"><span>{asking ? "Ophalen" : dateShort(day)}</span><span className="flex items-center gap-1.5"><span className={cn("size-[7px] rounded-full", now ? "bg-good" : "bg-bad")} />{time}</span></span>
      <RefreshCw aria-hidden className={cn("size-[18px]", asking && "animate-spin")} strokeWidth={1.75} />
    </button>
  );
}
