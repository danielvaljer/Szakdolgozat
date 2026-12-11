import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { LiveSearch } from "@/components/ui/live-search";
import { IconPlus } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { formatDate, formatNumber } from "@/lib/format";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { matchesWords, readParam, type RawSearchParams } from "@/lib/query";
import { getActor } from "@/server/auth/session";
import { garmentsForMember } from "@/server/services/garments";
import { listMembers } from "@/server/services/members";


export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "member:read")) redirect("/attekintes");

  const params = await searchParams;
  const search = readParam(params, "q").trim();
  const members = listMembers();
  const rows = members.filter((member) => {
    const ownedText = garmentsForMember(member.id)
      .map((g) => `${g.inventoryCode} ${g.label ?? ""}`)
      .join(" ");
    return matchesWords(`${member.name} ${member.email} ${member.phone} ${member.id} ${ownedText}`, search);
  });

  return (
    <>
      <PageHeader
        title={t.members.title}
        description={`${formatNumber(rows.length)} ${t.common.results} · ${t.members.subtitle}`}
        action={
          actor && can(actor.role, "member:write") ? (
            <Link href="/tagok/uj" className={buttonClass("primary", "md", "gap-1.5")}>
              <IconPlus width={18} height={18} />
              {t.members.newTitle}
            </Link>
          ) : null
        }
      />

      <form action="/tagok" method="get" className="rounded-md border border-line bg-surface p-3">
        <LiveSearch
          id="q"
          className="max-w-[420px]"
          defaultValue={search}
          placeholder="Név, e-mail vagy azonosító"
          ariaLabel={t.common.search}
        />
      </form>

      <div className="mt-3 overflow-hidden rounded-md border border-line bg-surface">
        <Table>
          <THead>
            <Tr>
              <Th>{t.columns.name}</Th>
              <Th className="hidden sm:table-cell">{t.columns.contact}</Th>
              <Th className="hidden md:table-cell">{t.members.since}</Th>
              <Th>{t.columns.active}</Th>
              <Th className="text-right">{t.members.owns}</Th>
            </Tr>
          </THead>
          <TBody>
            {rows.map((member) => (
              <Tr key={member.id} className="hover:bg-surface-muted">
                <Td>
                  <Link href={`/tagok/${member.id}`} className="font-medium hover:text-accent">
                    {member.name}
                  </Link>
                  <span className="ml-2 text-xs tabular-nums text-ink-muted">{member.id}</span>
                </Td>
                <Td className="hidden text-ink-muted sm:table-cell">
                  <span className="block text-xs">{member.email}</span>
                  <span className="block text-xs tabular-nums">{member.phone}</span>
                </Td>
                <Td className="hidden tabular-nums text-ink-muted md:table-cell">
                  {formatDate(member.memberSince)}
                </Td>
                <Td>
                  <Badge tone={member.active ? "success" : "neutral"}>
                    {member.active ? t.members.activeYes : t.members.activeNo}
                  </Badge>
                </Td>
                <Td className="text-right tabular-nums">
                  {formatNumber(garmentsForMember(member.id).length)}
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </div>
    </>
  );
}
