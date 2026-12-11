import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";
import { daysUntil, formatDays } from "@/lib/format";
import { t } from "@/lib/i18n/hu";
import type { GarmentCondition, GarmentStatus } from "@/lib/types";

/**
 * Jelvények EGY helyen (korábban két fájl volt: badge + status-badge).
 * Szabály: a jelvény mindig tartalmaz szöveget – a szín önmagában nem információ.
 */
export type BadgeTone = "neutral" | "info" | "warning" | "danger" | "success";

const badgeBase =
  "inline-flex items-baseline gap-1 whitespace-nowrap border-l-2 pl-1.5 text-[11px] font-semibold leading-4";

/** „Pecsét” stílus: nincs kitöltött pirula, csak vonal és szín – így nem néz ki sablonosnak. */
const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-line text-ink",
  info: "border-info text-info",
  warning: "border-warning text-warning",
  danger: "border-danger text-danger",
  success: "border-success text-success",
};

export interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = "neutral", className, children }: BadgeProps) {
  return <span className={cn(badgeBase, toneClasses[tone], className)}>{children}</span>;
}

/** A ruha kölcsönzési állapota. A „kiadható” a normál állapot, ezért szándékosan színtelen. */
const statusTone: Record<GarmentStatus, BadgeTone> = {
  available: "neutral",
  loaned: "info",
  overdue: "warning",
  repair: "neutral",
  lost: "danger",
};

export interface StatusBadgeProps {
  status: GarmentStatus;
  loanedTo?: string | null;
  dueAt?: string | null;
  className?: string;
}

export function StatusBadge({ status, loanedTo, dueAt, className }: StatusBadgeProps) {
  const detail =
    status === "loaned" && loanedTo
      ? ` · ${loanedTo}`
      : status === "overdue" && dueAt
        ? ` · ${formatDays(daysUntil(dueAt))}`
        : "";

  return (
    <Badge tone={statusTone[status]} className={cn(status === "repair" && "border-dotted", className)}>
      {t.status[status]}
      {detail}
    </Badge>
  );
}

/** A ruha fizikai állapota (új / jó / viselt / sérült). */
const conditionTone: Record<GarmentCondition, BadgeTone> = {
  new: "success",
  good: "neutral",
  worn: "neutral",
  damaged: "danger",
};

export function ConditionBadge({ condition }: { condition: GarmentCondition }) {
  return <Badge tone={conditionTone[condition]}>{t.condition[condition]}</Badge>;
}
