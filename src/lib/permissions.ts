import { fail, ok, type Result } from "@/lib/result";
import type { Actor, Action, Role } from "@/lib/types";

/**
 * Jogosultságok EGY táblázatban. A felület csak elrejti a tiltott lehetőséget –
 * a valódi védelem itt van, és minden szolgáltatás ezt hívja elsőként.
 */
const MATRIX: Record<Role, readonly Action[]> = {
  admin: [
    "garment:read",
    "garment:write",
    "garment:delete",
    "member:read",
    "member:write",
    "taxonomy:write",
    "loan:write",
    "log:read",
    "database:manage",
    "settings:write",
  ],
  inventory: ["garment:read", "garment:write", "member:read", "member:write", "loan:write", "log:read"],
  member: ["garment:read"],
};

export function can(role: Role, action: Action): boolean {
  return MATRIX[role].includes(action);
}

/** Bejelentkezés nélkül nincs semmi; bejelentkezve a szerepkör dönt. */
export function requirePermission(actor: Actor | null, action: Action): Result<Actor> {
  if (!actor) return fail("unauthenticated");
  if (!can(actor.role, action)) return fail("forbidden");
  return ok(actor);
}

export const ROLE_ORDER: readonly Role[] = ["admin", "inventory", "member"];
