"use server";

import { redirect } from "next/navigation";
import { addLog } from "@/server/db/audit";
import { mutateDb } from "@/server/db/store";
import { clearActor, getActor, isRole, setActor } from "@/server/auth/session";

/**
 * Bejelentkezés. Egyelőre név + szerepkör (a jogosultságok kipróbálásához);
 * a jelszavas, valódi azonosítás a Supabase Auth-tal jön novemberben.
 */
export async function loginAction(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const role = String(formData.get("role") ?? "");

  if (name.length < 3) redirect("/bejelentkezes?hiba=nameRequired");
  if (!isRole(role)) redirect("/bejelentkezes?hiba=invalidData");

  const actor = { name, role };
  await setActor(actor);
  mutateDb((db) => addLog(db, actor, "login", "auth", actor.name));

  redirect("/attekintes");
}

export async function logoutAction(): Promise<void> {
  const actor = await getActor();
  if (actor) mutateDb((db) => addLog(db, actor, "login", "auth", `${actor.name} (kilépés)`));
  await clearActor();

  redirect("/bejelentkezes");
}
