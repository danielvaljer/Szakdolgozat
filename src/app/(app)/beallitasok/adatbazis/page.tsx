import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/card";
import { FormError } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n/hu";
import { formatNumber } from "@/lib/format";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { emptyDatabaseAction, resetDatabaseAction } from "@/server/actions/database.actions";
import { getActor } from "@/server/auth/session";
import { databaseStats } from "@/server/services/database";

/**
 * Adatbázis-karbantartás (csak adminisztrátor).
 * Itt látszik, mi van a tárban, és innen lehet visszaállítani vagy kiüríteni.
 * A séma módosításának menete: docs/adatbazis.md és docs/testreszabhatosag.md.
 */
export default async function DatabasePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "database:manage")) redirect("/attekintes");

  const params = await searchParams;
  const errorKey = readParam(params, "hiba");
  const done = readParam(params, "ok");
  const stats = databaseStats();

  return (
    <>
      <PageHeader title={t.database.title} description={t.database.subtitle} />

      <FormError message={errorKey ? t.errors[errorKey as ErrorKey] : null} />

      {done === "reset" ? (
        <p role="status" className="mb-3 rounded-sm border border-line bg-surface-muted px-3 py-2 text-sm text-ink">
          {t.database.doneReset}
        </p>
      ) : null}
      {done === "empty" ? (
        <p role="status" className="mb-3 rounded-sm border border-line bg-surface-muted px-3 py-2 text-sm text-ink">
          {t.database.doneEmpty}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label={t.database.garments} value={formatNumber(stats.garments)} />
        <StatCard label={t.database.members} value={formatNumber(stats.members)} />
        <StatCard label={t.database.garmentTypes} value={formatNumber(stats.garmentTypes)} />
        <StatCard label={t.database.regions} value={formatNumber(stats.regions)} />
        <StatCard label={t.database.log} value={formatNumber(stats.log)} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title={t.database.reset} description={t.database.resetHint} />
          <CardBody>
            <form action={resetDatabaseAction}>
              <Button type="submit" variant="secondary">
                {t.database.reset}
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t.database.empty} description={t.database.emptyHint} />
          <CardBody>
            <form action={emptyDatabaseAction}>
              <Button type="submit" variant="danger">
                {t.database.empty}
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title={t.database.schemaTitle} />
          <CardBody>
            <p className="text-sm text-ink-muted">{t.database.schemaHint}</p>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
