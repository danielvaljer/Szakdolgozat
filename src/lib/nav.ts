import type { ComponentType, SVGProps } from "react";
import {
  IconGarment,
  IconHome,
  IconLog,
  IconMembers,
  IconPlus,
  IconSettings,
  IconSwap,
} from "@/components/ui/icons";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import type { Action, Role } from "@/lib/types";

/**
 * A navigáció EGY helyen: ebből épül az oldalsáv, a mobil alsó sáv és a „Több” fiók.
 * Minden pontnál ott van a szükséges jogosultság – a felület csak elrejti,
 * a szerver pedig úgyis tiltja (AGENTS.md 6. pont).
 */
export interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  action: Action;
}

export const primaryNav: readonly NavItem[] = [
  { href: "/attekintes", label: t.nav.attekintes, icon: IconHome, action: "garment:read" },
  { href: "/ruhak", label: t.nav.ruhak, icon: IconGarment, action: "garment:read" },
  {
    href: "/kiadas",
    label: `${t.nav.kiadas} / ${t.nav.visszavetel}`,
    icon: IconSwap,
    action: "loan:write",
  },
  { href: "/tagok", label: t.nav.tagok, icon: IconMembers, action: "member:read" },
  { href: "/naplo", label: t.nav.naplo, icon: IconLog, action: "log:read" },
];

export const settingsNav: readonly NavItem[] = [
  {
    href: "/beallitasok/ruhatipusok",
    label: t.nav.ruhatipusok,
    icon: IconSettings,
    action: "taxonomy:write",
  },
  {
    href: "/beallitasok/tajegysegek",
    label: t.nav.tajegysegek,
    icon: IconSettings,
    action: "taxonomy:write",
  },
  {
    href: "/beallitasok/testreszabes",
    label: t.nav.testreszabes,
    icon: IconSettings,
    action: "settings:write",
  },
  {
    href: "/beallitasok/adatbazis",
    label: t.nav.adatbazis,
    icon: IconSettings,
    action: "database:manage",
  },
];

/** Mobilon az alsó sáv; a kiemelt (középső) elem az „Új ruha”. */
export const mobileNav: readonly NavItem[] = [
  { href: "/attekintes", label: t.nav.attekintes, icon: IconHome, action: "garment:read" },
  { href: "/ruhak", label: t.nav.ruhak, icon: IconGarment, action: "garment:read" },
  { href: "/ruhak/uj", label: t.nav.ujRuha, icon: IconPlus, action: "garment:write" },
  { href: "/tagok", label: t.nav.tagok, icon: IconMembers, action: "member:read" },
];

export const mobileMoreNav: readonly NavItem[] = [
  { href: "/kiadas", label: t.nav.kiadas, icon: IconSwap, action: "loan:write" },
  { href: "/naplo", label: t.nav.naplo, icon: IconLog, action: "log:read" },
  {
    href: "/beallitasok/ruhatipusok",
    label: t.nav.ruhatipusok,
    icon: IconSettings,
    action: "taxonomy:write",
  },
  {
    href: "/beallitasok/tajegysegek",
    label: t.nav.tajegysegek,
    icon: IconSettings,
    action: "taxonomy:write",
  },
  {
    href: "/beallitasok/testreszabes",
    label: t.nav.testreszabes,
    icon: IconSettings,
    action: "settings:write",
  },
  {
    href: "/beallitasok/adatbazis",
    label: t.nav.adatbazis,
    icon: IconSettings,
    action: "database:manage",
  },
];

/** Csak azok a pontok, amelyekhez a szerepkörnek joga van. */
export function visibleNav(items: readonly NavItem[], role: Role): NavItem[] {
  return items.filter((item) => can(role, item.action));
}

export function isActive(pathname: string, href: string): boolean {
  if (href === "/attekintes") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

