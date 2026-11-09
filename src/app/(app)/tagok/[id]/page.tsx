import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { DueDate } from "@/components/ui/due-date";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { setMemberActiveAction } from "@/server/actions/member.actions";
import { getActor } from "@/server/auth/session";
import { garmentsForMember } from "@/server/services/garments";
import { getMember } from "@/server/services/members";
import { regionName, typeName } from "@/server/services/taxonomy";

export default async function MemberDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "member:read")) redirect("/attekintes");

  const { id } = await params;
  const member = getMember(id);

  if (!member) {
    notFound();
  }

  const errorKey = readParam(await searchParams, "hiba");
  const errorMessage = errorKey ? t.errors[errorKey as ErrorKey] : null;
  const canWrite = actor ? can(actor.role, "member:write") : false;
  const owned = garmentsForMember(member.id);

  return (
    <>
      <PageHeader
        title={member.name}
        description={`${member.id} · ${t.members.since}: ${formatDate(member.memberSince)}`}
        action={
          <>
            <Link href="/tagok" className={buttonClass("ghost")}>
              {t.common.back}
            </Link>
            {canWrite ? (
              <Link href={`/tagok/${member.id}/szerkesztes`} className={buttonClass("secondary")}>
                {t.members.editTitle}
              </Link>
            ) : null}
          </>
        }
      />

      {errorMessage ? (
        <p role="alert" className="mb-3 rounded-sm border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {errorMessage}
        </p>
      ) : null}


      <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
        <Card>
          <CardHeader title={t.columns.name} action={<Badge tone={member.active ? "success" : "neutral"}>{member.active ? t.members.activeYes : t.members.activeNo}</Badge>} />
          <CardBody>
            <dl className="text-sm">
              <div className="flex justify-between gap-4 border-b border-line py-2">
                <dt className="text-ink-muted">{t.columns.email}</dt>
                <dd className="text-ink">{member.email}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line py-2">
                <dt className="text-ink-muted">{t.columns.phone}</dt>
                <dd className="tabular-nums text-ink">{member.phone}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-ink-muted">{t.taxonomy.code}</dt>
                <dd className="tabular-nums text-ink">{member.id}</dd>
              </div>
            </dl>

            {canWrite ? (
              <form action={setMemberActiveAction} className="mt-4 border-t border-line pt-3">
                <input type="hidden" name="id" value={member.id} />
                <input type="hidden" name="active" value={member.active ? "false" : "true"} />
                <button
                  type="submit"
                  className={buttonClass(member.active ? "danger" : "secondary", "sm")}
                >
                  {member.active ? t.members.deactivate : t.members.activate}
                </button>
                <p className="mt-1.5 text-xs text-ink-muted">{t.members.deactivateHint}</p>
              </form>
            ) : null}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title={t.members.owns}
            description={`${owned.length} ${t.common.results}`}
          />
          {owned.length === 0 ? (
            <CardBody>
              <p className="text-sm text-ink-muted">{t.dashboard.noRecentLoans}</p>
            </CardBody>
          ) : (
            <Table>
              <THead>
                <Tr>
                  <Th>{t.columns.code}</Th>
                  <Th>{t.columns.type}</Th>
                  <Th>{t.columns.due}</Th>
                  <Th>{t.columns.status}</Th>
                </Tr>
              </THead>
              <TBody>
                {owned.map((garment) => (
                  <Tr key={garment.inventoryCode} className="hover:bg-surface-muted">
                    <Td>
                      <Link
                        href={`/ruhak/${garment.inventoryCode}`}
                        className="font-medium tabular-nums hover:text-accent"
                      >
                        {garment.inventoryCode}
                      </Link>
                    </Td>
                    <Td>
                      {typeName(garment.typeCode)} · {regionName(garment.regionSlug)}
                    </Td>
                    <Td className="text-ink-muted">
                      <DueDate value={garment.dueAt} />
                    </Td>
                    <Td>
                      <StatusBadge status={garment.status} dueAt={garment.dueAt} />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          )}
        </Card>
      </div>
    </>
  );
}
