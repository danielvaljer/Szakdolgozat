"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/server/auth/session";
import {
  createGarmentType,
  createRegion,
  deleteGarmentTypes,
  deleteRegions,
  renameGarmentType,
  renameRegion,
} from "@/server/services/taxonomy";

const TYPES_PATH = "/beallitasok/ruhatipusok";
const REGIONS_PATH = "/beallitasok/tajegysegek";

export async function createGarmentTypeAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const result = createGarmentType(actor, {
    code: String(formData.get("code") ?? ""),
    name: String(formData.get("name") ?? ""),
  });

  if (!result.ok) redirect(`${TYPES_PATH}?hiba=${result.error}`);

  revalidatePath(TYPES_PATH);
  revalidatePath("/ruhak");
  redirect(TYPES_PATH);
}

export async function renameGarmentTypeAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const code = String(formData.get("code") ?? "");
  const result = renameGarmentType(actor, code, { name: String(formData.get("name") ?? "") });

  if (!result.ok) redirect(`${TYPES_PATH}?hiba=${result.error}`);

  revalidatePath(TYPES_PATH);
  revalidatePath("/ruhak");
  redirect(TYPES_PATH);
}

export async function createRegionAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const result = createRegion(actor, { name: String(formData.get("name") ?? "") });

  if (!result.ok) redirect(`${REGIONS_PATH}?hiba=${result.error}`);

  revalidatePath(REGIONS_PATH);
  revalidatePath("/ruhak");
  redirect(REGIONS_PATH);
}

export async function renameRegionAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const slug = String(formData.get("slug") ?? "");
  const result = renameRegion(actor, slug, { name: String(formData.get("name") ?? "") });

  if (!result.ok) redirect(`${REGIONS_PATH}?hiba=${result.error}`);

  revalidatePath(REGIONS_PATH);
  revalidatePath("/ruhak");
  redirect(REGIONS_PATH);
}

/** Több kijelölt ruhatípus törlése egyszerre (a jelölőnégyzetek `kod` néven mennek). */
export async function deleteGarmentTypesAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const codes = formData.getAll("kod").map((value) => String(value));
  const result = deleteGarmentTypes(actor, codes);

  if (!result.ok) redirect(`${TYPES_PATH}?hiba=${result.error}`);

  revalidatePath(TYPES_PATH);
  revalidatePath("/ruhak");
  redirect(TYPES_PATH);
}

/** Több kijelölt tájegység törlése egyszerre (a jelölőnégyzetek `slug` néven mennek). */
export async function deleteRegionsAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const slugs = formData.getAll("slug").map((value) => String(value));
  const result = deleteRegions(actor, slugs);

  if (!result.ok) redirect(`${REGIONS_PATH}?hiba=${result.error}`);

  revalidatePath(REGIONS_PATH);
  revalidatePath("/ruhak");
  redirect(REGIONS_PATH);
}
