import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getActor } from "@/server/auth/session";

/**
 * A bejelentkezett felület: minden oldal a közös vázban jelenik meg.
 * Bejelentkezés nélkül ide nem lehet bejönni – ez a legelső kapu.
 */
export default async function AppGroupLayout({ children }: { children: ReactNode }) {
  const actor = await getActor();
  if (!actor) redirect("/bejelentkezes");

  return <AppShell actor={actor}>{children}</AppShell>;
}
