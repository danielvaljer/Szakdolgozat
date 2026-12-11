import { nextInventoryCode, splitInventoryCode } from "@/lib/code";
import { ON_LOAN_STATUSES } from "@/lib/options";
import { requirePermission } from "@/lib/permissions";
import { fail, ok, type Result } from "@/lib/result";
import { effectiveStatus } from "@/lib/status";
import type { Actor, FieldSetting, Garment, GarmentFieldKey, Loan } from "@/lib/types";
import { addLog, diffChanges } from "@/server/db/audit";
import { mutateDb, readDb } from "@/server/db/store";
import { garmentInputSchema } from "@/server/services/garment.schema";

/**
 * Ruha-szolgáltatás: itt vannak a szabályok (jogosultság, ellenőrzés, naplózás).
 * A képernyő csak meghívja – adatbázist nem lát (AGENTS.md 4. pont).
 */

const LOGGED_FIELDS = [
  "typeCode",
  "regionSlug",
  "size",
  "color",
  "label",
  "condition",
  "value",
  "notes",
];

/** Az űrlap üres mezője `null` lesz, nem üres szöveg. */
function blankToNull(value: string | null | undefined): string | null {
  const text = (value ?? "").trim();
  return text.length > 0 ? text : null;
}

/**
 * A kötelezőséget a BEÁLLÍTÁSOK döntik el (adminból állítható), és a szerver ellenőrzi:
 * így a „kötelező” nem csak egy csillag a felületen.
 */
function isMissing(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  return String(value).trim().length === 0;
}

function missingRequiredField(
  input: Record<string, unknown>,
  settings: readonly FieldSetting[],
): string | null {
  for (const setting of settings) {
    if (!setting.visible || !setting.required) continue;
    if (isMissing(input[setting.key])) return setting.key;
  }
  return null;
}

/** A rejtett mező értékét nem tároljuk (létrehozásnál üres, szerkesztésnél marad a régi). */
function isFieldVisible(settings: readonly FieldSetting[], key: GarmentFieldKey): boolean {
  return settings.some((setting) => setting.key === key && setting.visible);
}

export function listGarments(): readonly Garment[] {
  return readDb().garments;
}

export function getGarment(inventoryCode: string): Garment | undefined {
  const code = inventoryCode.trim().toUpperCase();
  return readDb().garments.find((garment) => garment.inventoryCode === code);
}

/** A következő kiadható azonosító előnézete az űrlapon. */
export function previewNextCode(typeCode: string): string {
  return nextInventoryCode(
    typeCode,
    readDb().garments.map((garment) => garment.inventoryCode),
  );
}

export function garmentsForMember(memberId: string): readonly Garment[] {
  const db = readDb();
  const codes = new Set(
    db.loans.filter((loan) => loan.memberId === memberId && !loan.returnedAt).map((loan) => loan.inventoryCode),
  );
  return db.garments.filter((garment) => codes.has(garment.inventoryCode));
}

export function loansForGarment(inventoryCode: string): readonly Loan[] {
  return readDb().loans.filter((loan) => loan.inventoryCode === inventoryCode);
}

export interface GarmentStats {
  total: number;
  available: number;
  loaned: number;
  overdue: number;
  repair: number;
}

/** Az áttekintés számai: a „lejárt” itt is számított, nem a tárolt mező. */
export function garmentStats(items: readonly Garment[]): GarmentStats {
  const statuses = items.map((item) => effectiveStatus(item));

  return {
    total: items.length,
    available: statuses.filter((status) => status === "available").length,
    loaned: statuses.filter((status) => status === "loaned").length,
    overdue: statuses.filter((status) => status === "overdue").length,
    repair: statuses.filter((status) => status === "repair").length,
  };
}

/** A legközelebbi határidők elöl; a határozatlan idejű kiadások a végén. */
export function recentLoans(limit: number): readonly Loan[] {
  return [...readDb().loans]
    .sort((left, right) => (left.dueAt ?? "9999-12-31").localeCompare(right.dueAt ?? "9999-12-31"))
    .slice(0, limit);
}

export function createGarment(actor: Actor | null, raw: unknown): Result<Garment> {
  const allowed = requirePermission(actor, "garment:write");
  if (!allowed.ok) return allowed;

  const parsed = garmentInputSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");
  const input = parsed.data;

  return mutateDb((db) => {
    if (!db.garmentTypes.some((type) => type.code === input.typeCode)) return fail("typeRequired");
    if (!db.regions.some((region) => region.slug === input.regionSlug)) return fail("regionRequired");

    /* A kötelező mezőket a beállítások adják – ugyanaz, amit az űrlap mutat. */
    if (missingRequiredField(input, db.fieldSettings)) return fail("fieldRequired");

    /* Az azonosító lehet kézzel írt vagy automatikus. Kézi kódnál ellenőrizzük a formát,
       a típus-egyezést és az egyediséget – ugyanazt, amit az adatbázis is kényszeríteni fog. */
    const manualCode = blankToNull(input.inventoryCode)?.toUpperCase() ?? null;
    let inventoryCode: string;

    if (manualCode) {
      const parts = splitInventoryCode(manualCode);
      if (!parts) return fail("codeFormat");
      if (parts.typeCode !== input.typeCode) return fail("codeMismatch");
      if (db.garments.some((item) => item.inventoryCode === manualCode)) return fail("codeExists");
      inventoryCode = manualCode;
    } else {
      inventoryCode = nextInventoryCode(
        input.typeCode,
        db.garments.map((item) => item.inventoryCode),
      );
    }

    const garment: Garment = {
      inventoryCode,
      typeCode: input.typeCode,
      regionSlug: input.regionSlug,
      size: isFieldVisible(db.fieldSettings, "size") ? blankToNull(input.size) : null,
      color: isFieldVisible(db.fieldSettings, "color") ? blankToNull(input.color) : null,
      label: isFieldVisible(db.fieldSettings, "label") ? blankToNull(input.label) : null,
      condition: input.condition as Garment["condition"],
      status: "available",
      loanedTo: null,
      dueAt: null,
      createdAt: new Date().toISOString().slice(0, 10),
      value: isFieldVisible(db.fieldSettings, "value") ? input.value : null,
      notes: isFieldVisible(db.fieldSettings, "notes") ? blankToNull(input.notes) : null,
    };

    db.garments.push(garment);
    addLog(db, allowed.value, "create", "garment", garment.inventoryCode, [
      { field: "typeCode", from: "", to: garment.typeCode },
      { field: "regionSlug", from: "", to: garment.regionSlug },
      { field: "size", from: "", to: garment.size ?? "" },
      { field: "label", from: "", to: garment.label ?? "" },
    ]);

    return ok(garment);
  });
}

export function updateGarment(actor: Actor | null, inventoryCode: string, raw: unknown): Result<Garment> {
  const allowed = requirePermission(actor, "garment:write");
  if (!allowed.ok) return allowed;

  const parsed = garmentInputSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");
  const input = parsed.data;

  return mutateDb((db) => {
    const garment = db.garments.find((item) => item.inventoryCode === inventoryCode.toUpperCase());
    if (!garment) return fail("notFound");
    if (!db.garmentTypes.some((type) => type.code === input.typeCode)) return fail("typeRequired");
    if (!db.regions.some((region) => region.slug === input.regionSlug)) return fail("regionRequired");
    if (missingRequiredField(input, db.fieldSettings)) return fail("fieldRequired");

    const before = { ...garment };
    garment.typeCode = input.typeCode;
    garment.regionSlug = input.regionSlug;
    /* Rejtett mezőnél a korábbi érték megmarad (nem törlődik véletlenül). */
    if (isFieldVisible(db.fieldSettings, "size")) garment.size = blankToNull(input.size);
    if (isFieldVisible(db.fieldSettings, "color")) garment.color = blankToNull(input.color);
    if (isFieldVisible(db.fieldSettings, "label")) garment.label = blankToNull(input.label);
    garment.condition = input.condition as Garment["condition"];
    if (isFieldVisible(db.fieldSettings, "value")) garment.value = input.value;
    if (isFieldVisible(db.fieldSettings, "notes")) garment.notes = blankToNull(input.notes);

    const changes = diffChanges(before, garment, LOGGED_FIELDS);
    if (changes.length > 0) {
      addLog(db, allowed.value, "update", "garment", garment.inventoryCode, changes);
    }

    return ok(garment);
  });
}

export function deleteGarment(actor: Actor | null, inventoryCode: string): Result<string> {
  const allowed = requirePermission(actor, "garment:delete");
  if (!allowed.ok) return allowed;

  return mutateDb((db) => {
    const index = db.garments.findIndex((item) => item.inventoryCode === inventoryCode.toUpperCase());
    const garment = db.garments[index];
    if (!garment) return fail("notFound");
    if (ON_LOAN_STATUSES.includes(garment.status)) return fail("onLoan");

    db.garments.splice(index, 1);
    db.loans = db.loans.filter((loan) => loan.inventoryCode !== garment.inventoryCode);
    addLog(db, allowed.value, "delete", "garment", garment.inventoryCode);

    return ok(garment.inventoryCode);
  });
}
