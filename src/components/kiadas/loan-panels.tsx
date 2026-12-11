import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { DueDate } from "@/components/ui/due-date";
import { FormRow, Input, Select } from "@/components/ui/form";
import { SelectAllCheckbox } from "@/components/ui/select-all-checkbox";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { daysUntil, formatDate } from "@/lib/format";
import { t } from "@/lib/i18n/hu";
import { CONDITION_OPTIONS } from "@/lib/options";
import type { Garment, Loan, Member } from "@/lib/types";
import { issueLoansAction, returnLoanAction } from "@/server/actions/loan.actions";

/** Kiadási fül: tag, nem kötelező határidő, és több kiadható ruha kijelölése egyszerre. */
export function IssueLoanPanel({
  members,
  garments,
  typeLabel,
  regionLabel,
  today,
}: {
  members: readonly Member[];
  garments: readonly Garment[];
  typeLabel: (code: string) => string;
  regionLabel: (slug: string) => string;
  today: string;
}) {
  return (
    <form id="kiadas-urlap" action={issueLoansAction} className="grid gap-4 xl:grid-cols-[1fr_2fr]">
      <Card>
        <CardHeader title={t.loans.tabIssue} />
        <CardBody className="flex flex-col gap-4">
          <FormRow label={t.loans.selectMember} htmlFor="memberId">
            <Select id="memberId" name="memberId" required defaultValue={members[0]?.id ?? ""}>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.id})
                </option>
              ))}
            </Select>
          </FormRow>

          <FormRow label={t.loans.dueAt} htmlFor="dueAt" hint={t.loans.dueAtHint}>
            <Input id="dueAt" name="dueAt" type="date" min={today} />
          </FormRow>

          <Button type="submit">{t.loans.issueSubmit}</Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t.loans.availableGarments} description={`${garments.length} ${t.common.results}`} />
        {garments.length === 0 ? (
          <CardBody>
            <p className="text-sm text-ink-muted">{t.loans.noAvailable}</p>
          </CardBody>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>
                  <SelectAllCheckbox formId="kiadas-urlap" label={t.taxonomy.selectAll} />
                </Th>
                <Th>{t.columns.code}</Th>
                <Th>{t.columns.type}</Th>
                <Th className="hidden sm:table-cell">{t.columns.label}</Th>
                <Th className="hidden md:table-cell">{t.columns.size}</Th>
              </Tr>
            </THead>
            <TBody>
              {garments.map((garment) => (
                <Tr key={garment.inventoryCode} className="hover:bg-surface-muted">
                  <Td>
                    <input
                      type="checkbox"
                      form="kiadas-urlap"
                      name="kod"
                      value={garment.inventoryCode}
                      aria-label={`${garment.inventoryCode} kijelölése`}
                      className="size-5 align-middle md:size-4"
                    />
                  </Td>
                  <Td className="font-medium tabular-nums">
                    <Link href={`/ruhak/${garment.inventoryCode}`} className="hover:text-accent">
                      {garment.inventoryCode}
                    </Link>
                  </Td>
                  <Td>
                    {typeLabel(garment.typeCode)} · {regionLabel(garment.regionSlug)}
                  </Td>
                  <Td className="hidden text-ink-muted sm:table-cell">
                    {garment.label ?? garment.color ?? "–"}
                  </Td>
                  <Td className="hidden tabular-nums md:table-cell">{garment.size ?? "–"}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </form>
  );
}


/** Visszavételi fül: nyitott kölcsönzések listája állapot- és sérülésrögzítéssel. */
export function ReturnLoanPanel({
  loans,
  garmentsByCode,
  typeLabel,
}: {
  loans: readonly Loan[];
  garmentsByCode: ReadonlyMap<string, Garment>;
  typeLabel: (code: string) => string;
}) {
  return (
    <Card>
      <CardHeader title={t.loans.openLoans} description={`${loans.length} ${t.common.results}`} />
      {loans.length === 0 ? (
        <CardBody>
          <p className="text-sm text-ink-muted">{t.loans.noOpenLoans}</p>
        </CardBody>
      ) : (
        <div className="divide-y divide-line">
          {loans.map((loan) => {
            const garment = garmentsByCode.get(loan.inventoryCode);
            const remaining = loan.dueAt ? daysUntil(loan.dueAt) : null;
            const overdue = remaining !== null && remaining < 0;

            return (
              <form
                key={loan.id}
                action={returnLoanAction}
                className="grid gap-3 p-4 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr_auto] lg:items-end"
              >
                <input type="hidden" name="loanId" value={loan.id} />

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/ruhak/${loan.inventoryCode}`}
                      className="font-medium tabular-nums text-ink hover:text-accent"
                    >
                      {loan.inventoryCode}
                    </Link>
                    <StatusBadge status={overdue ? "overdue" : "loaned"} dueAt={loan.dueAt} />
                  </div>
                  <p className="mt-1 text-sm text-ink">
                    {loan.memberName}
                    {garment ? ` · ${typeLabel(garment.typeCode)}` : ""}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {t.loans.loanedAt}: {formatDate(loan.loanedAt)} · {t.columns.due}:{" "}
                    <DueDate value={loan.dueAt} />
                  </p>
                </div>

                <div>
                  <label htmlFor={`cond_${loan.id}`} className="mb-1 block text-xs text-ink-muted">
                    {t.loans.conditionIn}
                  </label>
                  <Select
                    id={`cond_${loan.id}`}
                    name="conditionIn"
                    defaultValue={garment?.condition ?? "good"}
                  >
                    {CONDITION_OPTIONS.map((condition) => (
                      <option key={condition} value={condition}>
                        {t.condition[condition]}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label htmlFor={`out_${loan.id}`} className="mb-1 block text-xs text-ink-muted">
                    {t.loans.outcome}
                  </label>
                  <Select id={`out_${loan.id}`} name="outcome" defaultValue="available">
                    <option value="available">{t.loans.outcomeAvailable}</option>
                    <option value="repair">{t.loans.outcomeRepair}</option>
                    <option value="lost">{t.loans.outcomeLost}</option>
                  </Select>
                </div>

                <div>
                  <label htmlFor={`note_${loan.id}`} className="mb-1 block text-xs text-ink-muted">
                    {t.loans.damageNotes}
                  </label>
                  <Input id={`note_${loan.id}`} name="notes" maxLength={500} placeholder="Pl. szakadás, folt…" />
                </div>

                <Button type="submit" variant="secondary">
                  {t.loans.returnSubmit}
                </Button>
              </form>
            );
          })}
        </div>
      )}
    </Card>
  );
}
