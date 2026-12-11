/**
 * Minden szolgáltatás ezt adja vissza: siker vagy hiba – kivételt csak programhibára dobunk.
 * A hiba egy KULCS a szótárból (`t.errors`), nem kész mondat: a szöveg a felület dolga.
 */
export type Result<T> = { ok: true; value: T } | { ok: false; error: ErrorKey };

export type ErrorKey =
  | "notFound"
  | "invalidData"
  | "forbidden"
  | "unauthenticated"
  | "nameRequired"
  | "codeRequired"
  | "codeFormat"
  | "codeExists"
  | "codeMismatch"
  | "typeRequired"
  | "regionRequired"
  | "onLoan"
  | "inUse"
  | "fieldRequired"
  | "memberInactive"
  | "noGarmentSelected"
  | "garmentNotAvailable"
  | "invalidDueDate"
  | "loanNotOpen";

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function fail<T = never>(error: ErrorKey): Result<T> {
  return { ok: false, error };
}
