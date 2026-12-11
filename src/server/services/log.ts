import { matchesWords } from "@/lib/query";
import type { LogAction, LogEntry } from "@/lib/types";
import { readDb } from "@/server/db/store";

/** A napló csak olvasható: nincs benne írás és törlés (ez a rendszer bizonyítéka). */
export function listLog(): readonly LogEntry[] {
  return [...readDb().log].reverse();
}

export interface LogFilter {
  search?: string;
  action?: LogAction | "";
  target?: string;
}

/** Keresés és szűrés a naplóban: szabad szöveg, művelettípus és konkrét tárgy (pl. `ING-0042`). */
export function filterLog(filter: LogFilter): readonly LogEntry[] {
  const search = (filter.search ?? "").trim();
  const target = (filter.target ?? "").trim().toLowerCase();
  const action = filter.action ?? "";

  return listLog().filter((entry) => {
    if (action && entry.action !== action) return false;
    if (target && entry.label.toLowerCase() !== target) return false;
    if (search) {
      const changesText = entry.changes.map((c) => `${c.field} ${c.from} ${c.to}`).join(" ");
      return matchesWords(`${entry.actorName} ${entry.label} ${entry.action} ${entry.entity} ${changesText}`, search);
    }
    return true;
  });
}

