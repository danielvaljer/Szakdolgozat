import fs from "node:fs";
import path from "node:path";
import {
  garments as seedGarments,
  garmentTypes as seedGarmentTypes,
  loans as seedLoans,
  members as seedMembers,
  regions as seedRegions,
} from "@/lib/mock-data";
import { DEFAULT_FIELD_SETTINGS } from "@/lib/fields";
import type { FieldSetting, Garment, GarmentType, Loan, LogEntry, Member, Region } from "@/lib/types";

/**
 * Az adattár. OKTÓBER: egyetlen JSON-fájl a háttérben (`.data/store.json`), hogy a
 * kezelőfelület valódi mentést tudjon mutatni adatbázis nélkül is.
 *
 * NOVEMBER: ezt a fájlt a Drizzle/PostgreSQL réteg váltja fel – a szolgáltatások
 * (`src/server/services/`) maradnak, csak az itteni függvények neve változik.
 * Ez az EGYETLEN hely, ahol tartós adat keletkezik (AGENTS.md 4. pont).
 */
export interface Db {
  garmentTypes: GarmentType[];
  regions: Region[];
  garments: Garment[];
  members: Member[];
  loans: Loan[];
  log: LogEntry[];
  /** Adminból szerkeszthető mezőbeállítások (látható / kötelező / címke / sorrend). */
  fieldSettings: FieldSetting[];
}

const DATA_FILE_NAME = "store.json";

let cache: Db | null = null;
let cachePath: string | null = null;

/**
 * Hol van az adatfájl. A `STORE_DIR` környezeti változóval átirányítható
 * (a tesztek ezt használják, hogy ne nyúljanak a fejlesztői adatokhoz).
 */
function dataFile(): string {
  const dir = process.env.STORE_DIR ?? path.join(process.cwd(), ".data");
  return path.join(dir, DATA_FILE_NAME);
}

function seed(): Db {
  return {
    garmentTypes: seedGarmentTypes.map((item) => ({ ...item })),
    regions: seedRegions.map((item) => ({ ...item })),
    garments: seedGarments.map((item) => ({ ...item })),
    members: seedMembers.map((item) => ({ ...item })),
    loans: seedLoans.map((item) => ({ ...item })),
    log: [],
    fieldSettings: DEFAULT_FIELD_SETTINGS.map((item) => ({ ...item })),
  };
}

function load(): Db {
  const file = dataFile();
  if (cache && cachePath === file) return cache;

  try {
    const raw = fs.readFileSync(file, "utf8");
    cache = JSON.parse(raw) as Db;
  } catch {
    cache = seed();
    persist(cache);
  }

  cachePath = file;
  return cache;
}

function persist(db: Db): void {
  const file = dataFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(db, null, 2), "utf8");
  cachePath = file;
}

/** Olvasás – mindig a legfrissebb állapot. */
export function readDb(): Db {
  return load();
}

/**
 * Írás: másolaton dolgozik, és csak akkor ment, ha nem volt hiba.
 * Így egy elutasított művelet (pl. jogosultság) nem hagy félkész adatot.
 */
export function mutateDb<T>(work: (db: Db) => T): T {
  const draft = structuredClone(load());
  const result = work(draft);
  cache = draft;
  persist(draft);
  return result;
}

/** A bemutató előtti „gyári” állapot visszaállítása (a napló is törlődik). */
export function resetDb(): void {
  cache = seed();
  persist(cache);
}

/** Minden adat törlése, üres tár létrehozása (csak adminisztrátor, lásd services/database.ts). */
export function clearDb(): void {
  cache = {
    garmentTypes: [],
    regions: [],
    garments: [],
    members: [],
    loans: [],
    log: [],
    fieldSettings: DEFAULT_FIELD_SETTINGS.map((item) => ({ ...item })),
  };
  persist(cache);
}
