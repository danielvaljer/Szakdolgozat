import { cookies } from "next/headers";
import type { Actor, Role } from "@/lib/types";

/**
 * Munkamenet. OKTÓBER: a szerepkört egy sütiben tároljuk, hogy a jogosultsági rendszer
 * kipróbálható legyen. NOVEMBER: ezt a Supabase Auth (cookie-alapú session) váltja fel –
 * a `getActor()` marad, csak a belseje változik, ezért a többi kód nem érintett.
 *
 * Ez a fájl használ Next.js-t (sütik), ezért a szolgáltatások NEM importálják:
 * a szolgáltatás mindig `Actor` paramétert kap (AGENTS.md 4. pont).
 */
const ROLE_COOKIE = "rl_role";
const NAME_COOKIE = "rl_name";

const ROLES: readonly Role[] = ["admin", "inventory", "member"];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && ROLES.includes(value as Role);
}

export async function getActor(): Promise<Actor | null> {
  const store = await cookies();
  const role = store.get(ROLE_COOKIE)?.value;
  const name = store.get(NAME_COOKIE)?.value;

  if (!isRole(role) || !name) return null;
  return { name, role };
}

export async function setActor(actor: Actor): Promise<void> {
  const store = await cookies();
  const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 12,
  };

  store.set(ROLE_COOKIE, actor.role, options);
  store.set(NAME_COOKIE, actor.name, options);
}

export async function clearActor(): Promise<void> {
  const store = await cookies();
  store.delete(ROLE_COOKIE);
  store.delete(NAME_COOKIE);
}
