/**
 * Egyedi azonosítók: `TÍPUS-SORSZÁM`, pl. `ING-0042`.
 * Tiszta függvények – adatbázis nélkül tesztelhetők (lásd code.test.ts).
 * Az adatbázisnál ugyanez a szabály érvényes, csak tranzakcióban fut.
 */

const CODE_PATTERN = /^([A-Z]{2,4})-(\d{4,})$/;

export interface CodeParts {
  typeCode: string;
  sequence: number;
}

export function splitInventoryCode(code: string): CodeParts | null {
  const match = CODE_PATTERN.exec(code.trim().toUpperCase());
  if (!match) return null;
  const typeCode = match[1];
  const digits = match[2];
  if (!typeCode || !digits) return null;
  return { typeCode, sequence: Number(digits) };
}

export function formatInventoryCode(typeCode: string, sequence: number): string {
  return `${typeCode}-${String(sequence).padStart(4, "0")}`;
}

/** A típus következő szabad sorszáma. A meglévő kódokból számol, nem darabszámból. */
export function nextInventoryCode(typeCode: string, existingCodes: readonly string[]): string {
  const prefix = typeCode.trim().toUpperCase();
  let max = 0;

  for (const code of existingCodes) {
    const parts = splitInventoryCode(code);
    if (parts && parts.typeCode === prefix && parts.sequence > max) max = parts.sequence;
  }

  return formatInventoryCode(prefix, max + 1);
}

/** Típuskód (pl. `ING`) ellenőrzése: 2–4 nagybetű. */
export function isValidTypeCode(value: string): boolean {
  return /^[A-Z]{2,4}$/.test(value.trim().toUpperCase());
}

/** Névből url-barát azonosító: „Kalotaszegi” → `kalotaszegi`. Ékezet nélkül, mert URL-be kerül. */
export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

