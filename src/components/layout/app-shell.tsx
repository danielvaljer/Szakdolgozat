import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import type { Actor } from "@/lib/types";

/**
 * Az alkalmazás váza: oldalsáv (asztali gép) + fejléc + tartalom + alsó sáv (mobil).
 * Ez az egyetlen hely, ahol az elrendezés le van írva.
 */
export function AppShell({ actor, children }: { actor: Actor; children: ReactNode }) {
  return (
    <div className="min-h-svh overflow-x-clip lg:grid lg:grid-cols-[240px_1fr]">
      <Sidebar role={actor.role} />
      <div className="flex min-h-svh min-w-0 flex-col">
        <Topbar actor={actor} />
        <main className="mx-auto w-full min-w-0 max-w-[1200px] flex-1 px-4 py-5 pb-28 lg:px-6 lg:py-6 lg:pb-10">
          {children}
        </main>
        <BottomNav role={actor.role} />
      </div>
    </div>
  );
}
