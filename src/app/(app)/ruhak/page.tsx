import Link from "next/link";
import { GarmentFilters, QuickFilter } from "@/components/ruhak/garment-filters";
import { GarmentTable, PaginationBar } from "@/components/ruhak/garment-table";
import { buttonClass } from "@/components/ui/button";
import { IconPlus } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { formatNumber } from "@/lib/format";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import {
  filterGarments,
  paginate,
  parseGarmentQuery,
  sortGarments,
  stockCounts,
  type RawSearchParams,
} from "@/lib/query";
import { getActor } from "@/server/auth/session";
import { listGarments } from "@/server/services/garments";
import { listGarmentTypes, listRegions, regionName, typeName } from "@/server/services/taxonomy";

/**
 * A ruhaállomány listája. A szűrés, rendezés és lapozás mind az URL-ben van,
 * a nehéz rész pedig szerveroldalon fut (az adatbázisnál ezt a PostgreSQL végzi).
 */
export default async function GarmentsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  const query = parseGarmentQuery(await searchParams);

  const garments = listGarments();
  const types = listGarmentTypes();
  const regions = listRegions();

  const context = { typeName, regionName };
  const filtered = filterGarments(garments, query, context);
  const sorted = sortGarments(filtered, query.sort, query.direction);
  const result = paginate(sorted, query.page, query.perPage);
  const counts = stockCounts(garments, query, context);

  return (
    <>
      <PageHeader
        title={t.garments.title}
        description={`${formatNumber(result.total)} ${t.common.results}`}
        action={
          actor && can(actor.role, "garment:write") ? (
            <Link href="/ruhak/uj" className={buttonClass("primary", "md", "gap-1.5")}>
              <IconPlus width={18} height={18} />
              {t.garments.newTitle}
            </Link>
          ) : null
        }
      />

      <QuickFilter query={query} counts={counts} />

      <GarmentFilters query={query} types={types} regions={regions} />

      <div className="mt-3">
        <GarmentTable rows={result.rows} query={query} types={types} regions={regions} />
      </div>

      <PaginationBar
        query={query}
        total={result.total}
        page={result.page}
        pageCount={result.pageCount}
      />
    </>
  );
}

