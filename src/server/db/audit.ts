import type { Actor, EntityKind, LogAction, LogChange, LogEntry } from "@/lib/types";
import type { Db } from "@/server/db/store";

/**
 * Naplózás: minden író művelet ezen a ponton megy át (AGENTS.md 6. pont).
 * Nem kész mondatot tárolunk, hanem mező + előtte/utána értéket,
 * így a felület bármikor máshogy jelenítheti meg.
 */
export function addLog(
  db: Db,
  actor: Actor,
  action: LogAction,
  entity: EntityKind,
  label: string,
  changes: readonly LogChange[] = [],
): LogEntry {
  const entry: LogEntry = {
    id: `LOG-${String(db.log.length + 1).padStart(5, "0")}`,
    at: new Date().toISOString(),
    actorName: actor.name,
    actorRole: actor.role,
    action,
    entity,
    label,
    changes,
  };

  db.log.push(entry);
  return entry;
}

/** Két érték összehasonlítása naplózáshoz: csak a tényleges változás kerül be. */
export function diffChanges<T extends object>(
  before: T,
  after: T,
  fields: readonly string[],
): LogChange[] {
  const changes: LogChange[] = [];

  for (const field of fields) {
    const from = String((before as Record<string, unknown>)[field] ?? "");
    const to = String((after as Record<string, unknown>)[field] ?? "");
    if (from !== to) changes.push({ field, from, to });
  }

  return changes;
}
