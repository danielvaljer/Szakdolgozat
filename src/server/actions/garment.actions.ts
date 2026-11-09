"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/server/auth/session";
import { createGarment, deleteGarment, updateGarment } from "@/server/services/garments";

/**
 * Szerver akciók: a felület ezeket hívja, nem az adatbázist.
 * Hiba esetén visszairányítunk egy hibakóddal – a magyar szöveg a szótárból jön.
 */
function text(formData: FormData, key: string): string | null {
  const value = String(formData.get(key) ?? "").trim();
  return value.length > 0 ? value : null;
}

function number(formData: FormData, key: string): number | null {
  const raw = String(formData.get(key) ?? "").trim();
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function garmentFormToObject(formData: FormData) {
  return {
    typeCode: text(formData, "typeCode") ?? "",
    regionSlug: text(formData, "regionSlug") ?? "",
    size: text(formData, "size"),
    color: text(formData, "color"),
    label: text(formData, "label"),
    condition: text(formData, "condition") ?? "",
    value: number(formData, "value"),
    notes: text(formData, "notes"),
    inventoryCode: text(formData, "inventoryCode"),
  };
}

export async function createGarmentAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const result = createGarment(actor, garmentFormToObject(formData));

  if (!result.ok) redirect(`/ruhak/uj?hiba=${result.error}`);

  revalidatePath("/ruhak");
  revalidatePath("/attekintes");
  redirect(`/ruhak/${result.value.inventoryCode}`);
}

export async function updateGarmentAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const code = String(formData.get("inventoryCode") ?? "");
  const result = updateGarment(actor, code, garmentFormToObject(formData));

  if (!result.ok) redirect(`/ruhak/${code}/szerkesztes?hiba=${result.error}`);

  revalidatePath("/ruhak");
  revalidatePath(`/ruhak/${code}`);
  redirect(`/ruhak/${code}`);
}

export async function deleteGarmentAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const code = String(formData.get("inventoryCode") ?? "");
  const result = deleteGarment(actor, code);

  if (!result.ok) redirect(`/ruhak/${code}/szerkesztes?hiba=${result.error}`);

  revalidatePath("/ruhak");
  revalidatePath("/attekintes");
  redirect("/ruhak");
}
