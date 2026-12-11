import Link from "next/link";
import { redirect } from "next/navigation";
import { IssueLoanPanel, ReturnLoanPanel } from "@/components/kiadas/loan-panels";
import { cn } from "@/components/ui/cn";
import { FormError } from "@/components/ui/form";
import { LiveSearch } from "@/components/ui/live-search";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { matchesWords, readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { getActor } from "@/server/auth/session";
import { listGarments } from "@/server/services/garments";
import { listOpenLoans } from "@/server/services/loans";
import { listMembers } from "@/server/services/members";
import { regionName, typeName } from "@/server/services/taxonomy";

export const dynamic = "force-dynamic";

/** Kiadás és visszavétel egy képernyőn, két füllel (`?ful=kiad` | `?ful=vissza`). */
export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "loan:write")) redirect("/attekintes");

  const params = await searchParams;
  const tab = readParam(params, "ful") === "vissza" ? "return" : "issue";
  const search = readParam(params, "q").trim();
  const errorKey = readParam(params, "hiba");
  const done = readParam(params, "ok");

  const garments = listGarments();
  const activeMembers = listMembers()
    .filter((member) => member.active)
    .sort((left, right) => left.name.localeCompare(right.name, "hu"));

  const garmentsByCode = new Map(garments.map((item) => [item.inventoryCode, item]));

  const available = garments
    .filter((garment) => garment.status === "available")
    .filter((garment) =>
      matchesWords(
        [
          garment.inventoryCode,
          typeName(garment.typeCode),
          regionName(garment.regionSlug),
          garment.label ?? "",
          garment.color ?? "",
          garment.size ?? "",
          garment.notes ?? "",
        ].join(" "),
        search,
      ),
    )
    .slice(0, 60);

  const openLoans = listOpenLoans().filter((loan) => {
    const g = garmentsByCode.get(loan.inventoryCode);
    return matchesWords(
      [
        loan.inventoryCode,
        loan.memberName,
        loan.memberId,
        g ? typeName(g.typeCode) : "",
        g ? regionName(g.regionSlug) : "",
        g?.label ?? "",
        g?.color ?? "",
        g?.size ?? "",
      ].join(" "),
      search,
    );
  });

  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHeader title={t.loans.title} description={t.loans.subtitle} />

      <div className="mb-4 flex max-w-full flex-wrap rounded-sm border border-line bg-surface p-0.5" role="tablist">
        <Link
          href="/kiadas"
          role="tab"
          aria-selected={tab === "issue"}
          className={cn(
            "rounded-[2px] px-4 py-2 text-sm font-medium transition-colors",
            tab === "issue" ? "bg-accent text-on-accent" : "text-ink-muted hover:text-ink",
          )}
        >
          {t.loans.tabIssue}
        </Link>
        <Link
          href="/kiadas?ful=vissza"
          role="tab"
          aria-selected={tab === "return"}
          className={cn(
            "rounded-[2px] px-4 py-2 text-sm font-medium transition-colors",
            tab === "return" ? "bg-accent text-on-accent" : "text-ink-muted hover:text-ink",
          )}
        >
          {t.loans.tabReturn} ({openLoans.length})
        </Link>
      </div>

      <FormError message={errorKey ? t.errors[errorKey as ErrorKey] : null} />
      {done === "issue" || done === "return" ? (
        <p role="status" className="mb-3 rounded-sm border border-line bg-surface-muted px-3 py-2 text-sm text-ink">
          {done === "issue" ? t.loans.doneIssue : t.loans.doneReturn}
        </p>
      ) : null}

      <form action="/kiadas" method="get" className="mb-3 rounded-md border border-line bg-surface p-3">
        {tab === "return" ? <input type="hidden" name="ful" value="vissza" /> : null}
        <LiveSearch
          id="q"
          className="max-w-[420px]"
          defaultValue={search}
          placeholder={tab === "issue" ? t.loans.searchGarments : t.loans.searchLoans}
          ariaLabel={t.common.search}
        />
      </form>

      {tab === "issue" ? (
        <IssueLoanPanel
          members={activeMembers}
          garments={available}
          typeLabel={typeName}
          regionLabel={regionName}
          today={today}
        />
      ) : (
        <ReturnLoanPanel loans={openLoans} garmentsByCode={garmentsByCode} typeLabel={typeName} />
      )}
    </>
  );
}

