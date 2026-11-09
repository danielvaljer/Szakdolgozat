import Link from "next/link";
import { redirect } from "next/navigation";
import { LiveSearch } from "@/components/ui/live-search";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import { getActor } from "@/server/auth/session";
import { searchLog } from "@/server/services/log";

/**
 * Tevékenységnapló. Csak olvasható: minden írási művelet ide kerül
 * (ki, mikor, mit, mitől meddig). A részletes szűrés a novemberi szakaszban jön.
 */
export default async function LogPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "log:read")) redirect("/attekintes");

  const search = readParam(await searchParams, "q").trim();
  const entries = searchLog(search);

  return (
    <>
      <PageHeader
        title={t.log.title}
        description={`${entries.length} · ${t.log.subtitle}`}
      />

      <form action="/naplo" method="get" className="mb-3 rounded-md border border-line bg-surface p-3">
        <LiveSearch
          id="q"
          className="max-w-[420px]"
          defaultValue={search}
          placeholder={t.log.searchPlaceholder}
          ariaLabel={t.common.search}
        />
      </form>

      {entries.length === 0 ? (
        <p className="rounded-md border border-line bg-surface p-4 text-sm text-ink-muted">
          {t.log.empty}
        </p>
      ) : (
        <div className="overflow-hidden rounded-md border border-line bg-surface">
          <Table>
            <THead>
              <Tr>
                <Th>{t.log.columns.at}</Th>
                <Th>{t.log.columns.actor}</Th>
                <Th>{t.log.columns.action}</Th>
                <Th className="hidden md:table-cell">{t.log.columns.target}</Th>
                <Th className="hidden lg:table-cell">{t.log.columns.changes}</Th>
              </Tr>
            </THead>
            <TBody>
              {entries.map((entry) => (
                <Tr key={entry.id} className="align-top">
                  <Td className="whitespace-nowrap tabular-nums text-ink-muted">
                    {formatDateTime(entry.at)}
                  </Td>
                  <Td>
                    <span className="text-ink">{entry.actorName}</span>
                    <span className="ml-1.5 text-xs text-ink-muted">{t.roles[entry.actorRole]}</span>
                  </Td>
                  <Td>
                    <span className="font-medium">{t.log.action[entry.action]}</span>
                    <span className="ml-1.5 text-xs text-ink-muted">
                      {t.log.entity[entry.entity]}
                    </span>
                  </Td>
                  <Td className="hidden tabular-nums md:table-cell">{entry.label}</Td>
                  <Td className="hidden text-xs text-ink-muted lg:table-cell">
                    {entry.changes.length === 0
                      ? "–"
                      : entry.changes
                          .map(
                            (change) =>
                              `${fieldLabel(change.field)}: ${prettyValue(change.from)} → ${prettyValue(change.to)}`,
                          )
                          .join(" · ")}
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      )}

      <p className="mt-3 text-xs text-ink-muted">
        <Link href="/ruhak" className="hover:text-ink">
          {t.nav.ruhak}
        </Link>
      </p>
    </>
  );
}

/** A naplóban tárolt mezőkulcs → magyar címke. */
function fieldLabel(field: string): string {
  const [base, attribute] = field.split(".");

  const attributeLabels: Record<string, string> = {
    label: t.settings.label,
    visible: t.settings.visible,
    required: t.settings.required,
    order: t.settings.order,
  };

  if (attribute) return `${base} – ${attributeLabels[attribute] ?? attribute}`;

  const labels: Record<string, string> = {
    typeCode: t.columns.type,
    regionSlug: t.columns.region,
    size: t.columns.size,
    color: t.columns.color,
    label: t.columns.label,
    condition: t.columns.condition,
    value: t.columns.value,
    notes: t.columns.notes,
    name: t.columns.name,
    email: t.columns.email,
    phone: t.columns.phone,
  };

  return labels[field] ?? field;
}

/** `true`/`false` helyett „igen”/„nem”, üres érték helyett „–”. */
function prettyValue(value: string): string {
  if (value === "true") return t.log.yes;
  if (value === "false") return t.log.no;
  return value.length > 0 ? value : "–";
}

