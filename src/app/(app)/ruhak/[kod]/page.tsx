import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConditionBadge, StatusBadge } from "@/components/ui/badge";
import { DueDate } from "@/components/ui/due-date";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { getActor } from "@/server/auth/session";
import { getGarment, loansForGarment } from "@/server/services/garments";
import { listFieldSettings } from "@/server/services/settings";
import { regionName, typeName } from "@/server/services/taxonomy";
import type { GarmentFieldKey } from "@/lib/types";

function DataRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-2 last:border-b-0">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink">{children}</dd>
    </div>
  );
}

export default async function GarmentDetailPage({
  params,
}: {
  params: Promise<{ kod: string }>;
}) {
  const actor = await getActor();
  const { kod } = await params;
  const garment = getGarment(kod);

  if (!garment) {
    notFound();
  }

  const canWrite = actor ? can(actor.role, "garment:write") : false;
  const fields = listFieldSettings();
  const history = loansForGarment(garment.inventoryCode);
  const isLoaned = garment.status === "loaned" || garment.status === "overdue";

  /** A mező értéke a beállításokból vezérelt sorrendben (a címke is onnan jön). */
  const fieldValue = (key: GarmentFieldKey): React.ReactNode => {
    switch (key) {
      case "label":
        return garment.label ?? "–";
      case "size":
        return garment.size ?? "–";
      case "color":
        return garment.color ?? "–";
      case "condition":
        return <ConditionBadge condition={garment.condition} />;
      case "value":
        return formatCurrency(garment.value);
      case "notes":
        return garment.notes ?? "–";
      default:
        return "–";
    }
  };

  return (
    <>
      <PageHeader
        title={garment.inventoryCode}
        description={`${typeName(garment.typeCode)} · ${regionName(garment.regionSlug)}`}
        action={
          <>
            <Link href="/ruhak" className={buttonClass("ghost")}>
              {t.common.back}
            </Link>
            {canWrite ? (
              <Link
                href={`/ruhak/${garment.inventoryCode}/szerkesztes`}
                className={buttonClass("secondary")}
              >
                {t.garments.editTitle}
              </Link>
            ) : null}
          </>
        }
      />


      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader
              title={t.garments.detailTitle}
              action={<StatusBadge status={garment.status} loanedTo={garment.loanedTo} dueAt={garment.dueAt} />}
            />
            <CardBody>
              <dl>
                <DataRow label={t.columns.type}>{typeName(garment.typeCode)}</DataRow>
                <DataRow label={t.columns.region}>{regionName(garment.regionSlug)}</DataRow>
                {fields
                  .filter((field) => field.visible)
                  .map((field) => (
                    <DataRow key={field.key} label={field.label}>
                      {fieldValue(field.key)}
                    </DataRow>
                  ))}
                <DataRow label={t.garments.created}>{formatDate(garment.createdAt)}</DataRow>
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={t.garments.loanHistory} />
            {history.length === 0 ? (
              <CardBody>
                <p className="text-sm text-ink-muted">{t.garments.noLoanHistory}</p>
              </CardBody>
            ) : (
              <Table>
                <THead>
                  <Tr>
                    <Th>{t.columns.member}</Th>
                    <Th>Kiadva</Th>
                    <Th>{t.columns.due}</Th>
                  </Tr>
                </THead>
                <TBody>
                  {history.map((loan) => (
                    <Tr key={loan.id}>
                      <Td>{loan.memberName}</Td>
                      <Td className="tabular-nums">{formatDate(loan.loanedAt)}</Td>
                      <Td className="tabular-nums">{formatDate(loan.dueAt)}</Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          {isLoaned ? (
            <Card className="border-info">
              <CardBody>
                <p className="text-xs uppercase tracking-wide text-ink-muted">
                  {t.garments.currentlyLoanedTo}
                </p>
                <p className="mt-1 text-base font-semibold text-ink">{garment.loanedTo}</p>
                <p className="text-sm text-ink-muted">
                  {t.columns.due}: <DueDate value={garment.dueAt} />
                </p>
              </CardBody>
            </Card>
          ) : null}

          <Card>
            <CardHeader title={t.garments.images} />
            <CardBody className="grid grid-cols-2 gap-2">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="grid aspect-square place-items-center rounded-sm border border-dashed border-line text-xs text-ink-muted"
                >
                  {slot === 0 ? "fő kép" : "kép"}
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={t.common.actions} />
            <CardBody className="flex flex-col gap-2">
              <Link
                href={isLoaned ? `/kiadas?ful=vissza&q=${garment.inventoryCode}` : `/kiadas?q=${garment.inventoryCode}`}
                className={buttonClass("primary", "md", "justify-start")}
              >
                {isLoaned ? t.loans.tabReturn : t.dashboard.newLoan}
              </Link>
              <Link href={`/naplo?targy=${garment.inventoryCode}`} className={buttonClass("ghost", "md", "justify-start")}>
                {t.nav.naplo}
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
