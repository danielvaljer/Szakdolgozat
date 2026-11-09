import { readDb } from "@/server/db/store";
import type { LogEntry } from "@/lib/types";

/** A napló csak olvasható: nincs benne írás és törlés (ez a rendszer bizonyítéka). */
export function listLog(): readonly LogEntry[] {
  return [...readDb().log].reverse();
}

/** Keresés a naplóban: szereplő, tárgy vagy művelet nevére. */
export function searchLog(needle: string): readonly LogEntry[] {
  const query = needle.trim().toLowerCase();
  if (!query) return listLog();

  return listLog().filter((entry) =>
    `${entry.actorName} ${entry.label} ${entry.action} ${entry.entity}`.toLowerCase().includes(query),
  );
}
