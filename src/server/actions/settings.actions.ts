"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FIELD_KEYS } from "@/lib/fields";
import { getActor } from "@/server/auth/session";
import { updateFieldSettings } from "@/server/services/settings";

const PATH = "/beallitasok/testreszabes";

/**
 * A mezőbeállítások mentése. A jelölőnégyzetek hiányában nem küldenek értéket,
 * ezért a „nincs benne a beküldött adatokban” = kikapcsolva.
 */
export async function updateFieldSettingsAction(formData: FormData): Promise<void> {
  const actor = await getActor();

  const fields = FIELD_KEYS.map((key) => ({
    key,
    label: String(formData.get(`label_${key}`) ?? ""),
    visible: formData.get(`visible_${key}`) !== null,
    required: formData.get(`required_${key}`) !== null,
    order: Number.parseInt(String(formData.get(`order_${key}`) ?? "0"), 10) || 0,
  }));

  const result = updateFieldSettings(actor, { fields });
  if (!result.ok) redirect(`${PATH}?hiba=${result.error}`);

  revalidatePath(PATH);
  revalidatePath("/ruhak");
  revalidatePath("/ruhak/uj");
  redirect(`${PATH}?ok=1`);
}
