import { requirePermission } from "@/lib/permissions";
import { ok, type Result } from "@/lib/result";
import type { Actor } from "@/lib/types";
import { addLog } from "@/server/db/audit";
import { clearDb, mutateDb, readDb, resetDb } from "@/server/db/store";

/**
 * Adatbázis-karbantartás (csak adminisztrátor).
 * Októberben ez a helyi tárra hat; novembertől ugyanezek a műveletek a PostgreSQL-en
 * futnak (lásd `docs/testreszabhatosag.md`).
 */
export interface DatabaseStats {
  garments: number;
  members: number;
  garmentTypes: number;
  regions: number;
  log: number;
}

export function databaseStats(): DatabaseStats {
  const db = readDb();
  return {
    garments: db.garments.length,
    members: db.members.length,
    garmentTypes: db.garmentTypes.length,
    regions: db.regions.length,
    log: db.log.length,
  };
}

/** Mintaadatok visszaállítása (a napló is törlődik, majd egy bejegyzés jelzi a műveletet). */
export function resetDatabase(actor: Actor | null): Result<DatabaseStats> {
  const allowed = requirePermission(actor, "database:manage");
  if (!allowed.ok) return allowed;

  resetDb();
  mutateDb((db) => addLog(db, allowed.value, "update", "auth", "mintaadatok visszaállítva"));

  return ok(databaseStats());
}

/** Minden adat törlése. A törzsadatokat ezután újra fel kell venni. */
export function emptyDatabase(actor: Actor | null): Result<DatabaseStats> {
  const allowed = requirePermission(actor, "database:manage");
  if (!allowed.ok) return allowed;

  clearDb();
  mutateDb((db) => addLog(db, allowed.value, "delete", "auth", "minden adat törölve"));

  return ok(databaseStats());
}
