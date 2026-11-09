import type { GarmentCondition, GarmentStatus } from "@/lib/types";

/**
 * A választható értékek EGY helyen (űrlapok, szűrők, tesztelés).
 * A megjelenő szöveg a szótárból jön – itt csak a gépi értékek vannak.
 */
export const SIZE_OPTIONS: readonly string[] = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "34",
  "36",
  "38",
  "40",
  "42",
  "44",
  "46",
  "48",
  "egységes",
];

export const CONDITION_OPTIONS: readonly GarmentCondition[] = ["new", "good", "worn", "damaged"];

export const STATUS_OPTIONS: readonly GarmentStatus[] = [
  "available",
  "loaned",
  "overdue",
  "repair",
  "lost",
];

/** Ezek a ruhák nem törölhetők: előbb vissza kell venni őket. */
export const ON_LOAN_STATUSES: readonly GarmentStatus[] = ["loaned", "overdue"];
