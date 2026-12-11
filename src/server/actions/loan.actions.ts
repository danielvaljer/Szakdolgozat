"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getActor } from "@/server/auth/session";
import { issueLoans, returnLoan } from "@/server/services/loans";

const PATH = "/kiadas";

/** Több ruha kiadása egyszerre egy kiválasztott tagnak. */
export async function issueLoansAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const memberId = String(formData.get("memberId") ?? "").trim();
  const dueRaw = String(formData.get("dueAt") ?? "").trim();
  const inventoryCodes = formData.getAll("kod").map((value) => String(value));

  if (inventoryCodes.length === 0) redirect(`${PATH}?hiba=noGarmentSelected`);

  const result = issueLoans(actor, {
    memberId,
    inventoryCodes,
    dueAt: dueRaw.length > 0 ? dueRaw : null,
  });

  if (!result.ok) redirect(`${PATH}?hiba=${result.error}`);

  revalidatePath(PATH);
  revalidatePath("/ruhak");
  revalidatePath("/attekintes");
  revalidatePath("/tagok");
  redirect(`${PATH}?ok=issue`);
}

/** Nyitott kölcsönzés visszavétele állapot- és kimenetel-rögzítéssel. */
export async function returnLoanAction(formData: FormData): Promise<void> {
  const actor = await getActor();
  const loanId = String(formData.get("loanId") ?? "").trim();
  const conditionIn = String(formData.get("conditionIn") ?? "");
  const outcome = String(formData.get("outcome") ?? "available");
  const notesRaw = String(formData.get("notes") ?? "").trim();

  const result = returnLoan(actor, {
    loanId,
    conditionIn,
    outcome,
    notes: notesRaw.length > 0 ? notesRaw : null,
  });

  if (!result.ok) redirect(`${PATH}?ful=vissza&hiba=${result.error}`);

  revalidatePath(PATH);
  revalidatePath("/ruhak");
  revalidatePath("/attekintes");
  revalidatePath("/tagok");
  redirect(`${PATH}?ful=vissza&ok=return`);
}
