"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/lib/i18n/hu";
import { BrandMark } from "@/components/ui/icons";
import { isActive, primaryNav, settingsNav, visibleNav, type NavItem } from "@/lib/nav";
import type { Role } from "@/lib/types";
import { cn } from "@/components/ui/cn";

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 border-l-2 px-3 py-2 text-sm transition-colors",
        active
          ? "border-accent bg-surface-muted font-medium text-ink"
          : "border-transparent text-ink-muted hover:bg-surface-muted/60 hover:text-ink",
      )}
    >
      <Icon width={18} height={18} className={active ? "text-accent" : undefined} />
      {item.label}
    </Link>
  );
}

/** Asztali oldalsáv. Mobilon rejtve (ott az alsó sáv navigál). */
export function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const main = visibleNav(primaryNav, role);
  const settings = visibleNav(settingsNav, role);

  return (
    <aside className="hidden border-r-2 border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col">
      <div className="flex h-14 items-center gap-2.5 border-b border-line px-4">
        <BrandMark className="size-7" />
        <div className="leading-tight">
          <p className="text-sm font-semibold text-ink">{t.app.name}</p>
          <p className="text-xs text-ink-muted">{t.app.tagline}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-0.5">
          {main.map((item) => (
            <li key={item.href}>
              <NavLink item={item} active={isActive(pathname, item.href)} />
            </li>
          ))}
        </ul>

        {settings.length > 0 ? (
          <>
            <p className="mt-4 px-3 pb-1 text-xs font-medium uppercase tracking-wide text-ink-muted">
              {t.nav.beallitasok}
            </p>
            <ul className="space-y-0.5">
              {settings.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} active={isActive(pathname, item.href)} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </nav>

      <div className="border-t border-line px-3 py-2 text-xs text-ink-muted">{t.common.demo}</div>
    </aside>
  );
}

