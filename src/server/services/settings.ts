import { fieldMap, sortFields, withDefaults } from "@/lib/fields";
import { requirePermission } from "@/lib/permissions";
import { fail, ok, type Result } from "@/lib/result";
import type { Actor, FieldSetting, GarmentFieldKey } from "@/lib/types";
import { addLog } from "@/server/db/audit";
import { mutateDb, readDb } from "@/server/db/store";
import { fieldSettingsInputSchema } from "@/server/services/settings.schema";

/**
 * Mezőbeállítások: mit lát a felhasználó a ruha űrlapján, mi kötelező, mi a címe.
 * A beállítás az ADATTÁRBAN él, ezért azonnal érvényes – és a szerver is ellenőrzi,
 * nem csak a felület (a „kötelező” nem lehet pusztán kozmetika).
 */
export function listFieldSettings(): readonly FieldSetting[] {
  return sortFields(withDefaults(readDb().fieldSettings));
}

export function fieldSettingsMap(): Map<GarmentFieldKey, FieldSetting> {
  return fieldMap(listFieldSettings());
}

/** A kötelező és látható mezők kulcsai – a ruha-szolgáltatás ezt használja. */
export function requiredFieldKeys(): GarmentFieldKey[] {
  return listFieldSettings()
    .filter((field) => field.visible && field.required)
    .map((field) => field.key);
}

export function visibleFieldKeys(): GarmentFieldKey[] {
  return listFieldSettings()
    .filter((field) => field.visible)
    .map((field) => field.key);
}

export function updateFieldSettings(actor: Actor | null, raw: unknown): Result<readonly FieldSetting[]> {
  const allowed = requirePermission(actor, "settings:write");
  if (!allowed.ok) return allowed;

  const parsed = fieldSettingsInputSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");

  return mutateDb((db) => {
    const before = fieldMap(withDefaults(db.fieldSettings));

    for (const incoming of parsed.data.fields) {
      const current = before.get(incoming.key as GarmentFieldKey);
      if (!current) continue;

      /* Rejtett mező nem lehet kötelező: az kitölthetetlen űrlapot adna. */
      const next: FieldSetting = {
        key: current.key,
        label: incoming.label,
        visible: incoming.visible,
        required: incoming.visible ? incoming.required : false,
        order: incoming.order,
      };

      if (current.label !== next.label) {
        addLog(db, allowed.value, "update", "settings", next.key, [
          { field: `${next.key}.label`, from: current.label, to: next.label },
        ]);
      }
      if (current.visible !== next.visible) {
        addLog(db, allowed.value, "update", "settings", next.key, [
          {
            field: `${next.key}.visible`,
            from: String(current.visible),
            to: String(next.visible),
          },
        ]);
      }
      if (current.required !== next.required) {
        addLog(db, allowed.value, "update", "settings", next.key, [
          {
            field: `${next.key}.required`,
            from: String(current.required),
            to: String(next.required),
          },
        ]);
      }
      if (current.order !== next.order) {
        addLog(db, allowed.value, "update", "settings", next.key, [
          { field: `${next.key}.order`, from: String(current.order), to: String(next.order) },
        ]);
      }

      const index = db.fieldSettings.findIndex((field) => field.key === next.key);
      if (index >= 0) db.fieldSettings[index] = next;
      else db.fieldSettings.push(next);
    }

    return ok(sortFields(withDefaults(db.fieldSettings)));
  });
}
