"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/server/auth/session";
import { emptyDatabase, resetDatabase } from "@/server/services/database";

const DATABASE_PATH = "/beallitasok/adatbazis";

/** Mintaadatok visszaállítása (csak adminisztrátor). */
export async function resetDatabaseAction(): Promise<void> {
  const actor = await getActor();
  const result = resetDatabase(actor);

  if (!result.ok) redirect(`${DATABASE_PATH}?hiba=${result.error}`);

  revalidatePath("/", "layout");
  redirect(`${DATABASE_PATH}?ok=reset`);
}

/** Minden adat törlése (csak adminisztrátor). */
export async function emptyDatabaseAction(): Promise<void> {
  const actor = await getActor();
  const result = emptyDatabase(actor);

  if (!result.ok) redirect(`${DATABASE_PATH}?hiba=${result.error}`);

  revalidatePath("/", "layout");
  redirect(`${DATABASE_PATH}?ok=empty`);
}
