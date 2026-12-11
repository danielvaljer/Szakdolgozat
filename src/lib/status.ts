import type { Garment, GarmentStatus } from "@/lib/types";

/**
 * A „lejárt” NEM tárolt állapot, hanem a határidőből számított jelző
 * (lásd docs/adatbazis.md). Így nem kell éjszakai frissítő feladat.
 */
export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isOverdue(dueAt: string | null, reference: string = today()): boolean {
  return Boolean(dueAt) && dueAt! < reference;
}

/** A listában, adatlapon és összesítőben EZT kell mutatni, nem a nyers `status` mezőt. */
export function effectiveStatus(garment: Garment, reference: string = today()): GarmentStatus {
  if (garment.status === "loaned" && isOverdue(garment.dueAt, reference)) return "overdue";
  return garment.status;
}

/** Kiadva-vagy-lejárt: ez a „nincs a raktárban” halmaz. */
export function isOut(status: GarmentStatus): boolean {
  return status === "loaned" || status === "overdue";
}
