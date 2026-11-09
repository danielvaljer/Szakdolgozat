import { t } from "@/lib/i18n/hu";
import type { FieldSetting, GarmentFieldKey } from "@/lib/types";

/**
 * A ruha űrlap mezőinek GYÁRI beállításai. A felhasználó ezt írhatja felül
 * a `/beallitasok/testreszabes` oldalon; a felülírás az adattárban él.
 * A típus és a tájegység nincs a listában: azok mindig láthatók és kötelezők.
 */
export const DEFAULT_FIELD_SETTINGS: readonly FieldSetting[] = [
  { key: "label", label: t.columns.label, visible: true, required: false, order: 10 },
  { key: "size", label: t.columns.size, visible: true, required: false, order: 20 },
  { key: "color", label: t.columns.color, visible: true, required: false, order: 30 },
  { key: "condition", label: t.columns.condition, visible: true, required: true, order: 40 },
  { key: "value", label: t.columns.value, visible: true, required: false, order: 50 },
  { key: "notes", label: t.columns.notes, visible: true, required: false, order: 60 },
];

export const FIELD_KEYS: readonly GarmentFieldKey[] = [
  "label",
  "size",
  "color",
  "condition",
  "value",
  "notes",
];

/** Sorrend szerint (az űrlap ebben a sorrendben épül fel). */
export function sortFields(fields: readonly FieldSetting[]): FieldSetting[] {
  return [...fields].sort((left, right) => left.order - right.order);
}

/** Kulcs szerinti gyors elérés (űrlap, részletoldal, ellenőrzés). */
export function fieldMap(fields: readonly FieldSetting[]): Map<GarmentFieldKey, FieldSetting> {
  return new Map(fields.map((field) => [field.key, field]));
}

/** Csak a látható mezők, sorrendben. */
export function visibleFields(fields: readonly FieldSetting[]): FieldSetting[] {
  return sortFields(fields).filter((field) => field.visible);
}

/** Hiányzó beállítások pótlása a gyári értékekkel (pl. régi adatfájl esetén). */
export function withDefaults(fields: readonly FieldSetting[]): FieldSetting[] {
  const known = fieldMap(fields);

  return DEFAULT_FIELD_SETTINGS.map((fallback) => {
    const current = known.get(fallback.key);
    return current ? { ...fallback, ...current } : { ...fallback };
  });
}
