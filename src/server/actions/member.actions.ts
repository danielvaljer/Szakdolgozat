"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/server/auth/session";
import { createMember, setMemberActive, updateMember } from "@/server/services/members";

function memberFormToObject(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
  };
}

export async function createMemberAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const result = createMember(actor, memberFormToObject(formData));

  if (!result.ok) redirect(`/tagok/uj?hiba=${result.error}`);

  revalidatePath("/tagok");
  redirect(`/tagok/${result.value.id}`);
}

export async function updateMemberAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const id = String(formData.get("id") ?? "");
  const result = updateMember(actor, id, memberFormToObject(formData));

  if (!result.ok) redirect(`/tagok/${id}/szerkesztes?hiba=${result.error}`);

  revalidatePath("/tagok");
  revalidatePath(`/tagok/${id}`);
  redirect(`/tagok/${id}`);
}

export async function setMemberActiveAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  const result = setMemberActive(actor, id, active);

  if (!result.ok) redirect(`/tagok/${id}?hiba=${result.error}`);

  revalidatePath("/tagok");
  revalidatePath(`/tagok/${id}`);
  redirect(`/tagok/${id}`);
}
