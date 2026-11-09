import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FormError, FormRow, Input } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { SelectAllCheckbox } from "@/components/ui/select-all-checkbox";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import {
  createRegionAction,
  deleteRegionsAction,
  renameRegionAction,
} from "@/server/actions/taxonomy.actions";
import { getActor } from "@/server/auth/session";
import { listGarments } from "@/server/services/garments";
import { listRegions } from "@/server/services/taxonomy";

/** Tájegységek kezelése (adminisztrátor). Az azonosító a névből képződik, ezért nem változik. */
export default async function RegionsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "taxonomy:write")) redirect("/attekintes");

  const errorKey = readParam(await searchParams, "hiba");
  const errorMessage = errorKey ? t.errors[errorKey as ErrorKey] : null;

  const regions = listRegions();
  const garments = listGarments();
  const usage = (slug: string) => garments.filter((garment) => garment.regionSlug === slug).length;

  return (
    <>
      <PageHeader title={t.taxonomy.regionsTitle} description={t.taxonomy.regionsSubtitle} />

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader title={t.taxonomy.regionsTitle} />
          <form id="tajegyseg-torles" action={deleteRegionsAction} />
          <Table>
            <THead>
              <Tr>
                <Th>
                  <SelectAllCheckbox formId="tajegyseg-torles" label={t.taxonomy.selectAll} />
                </Th>
                <Th>{t.taxonomy.code}</Th>
                <Th>{t.columns.name}</Th>
                <Th className="text-right">{t.taxonomy.inUse}</Th>
              </Tr>
            </THead>
            <TBody>
              {regions.map((region) => (
                <Tr key={region.slug}>
                  <Td>
                    <input
                      type="checkbox"
                      form="tajegyseg-torles"
                      name="slug"
                      value={region.slug}
                      aria-label={`${region.name} kijelölése`}
                      className="size-5 align-middle md:size-4"
                    />
                  </Td>
                  <Td className="text-ink-muted">{region.slug}</Td>
                  <Td>
                    <form action={renameRegionAction} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input type="hidden" name="slug" value={region.slug} />
                      <Input
                        name="name"
                        defaultValue={region.name}
                        aria-label={`${region.slug} ${t.columns.name}`}
                        maxLength={80}
                        required
                        className="max-w-[240px]"
                      />
                      <Button type="submit" variant="secondary" size="sm">
                        {t.taxonomy.rename}
                      </Button>
                    </form>
                  </Td>
                  <Td className="text-right tabular-nums text-ink-muted">{usage(region.slug)}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
          <div className="flex flex-wrap items-center gap-2 border-t border-line p-3">
            <Button type="submit" form="tajegyseg-torles" variant="danger" size="sm">
              {t.taxonomy.deleteSelected}
            </Button>
            <span className="text-xs text-ink-muted">{t.taxonomy.deleteHint}</span>
          </div>
        </Card>

        <Card>
          <CardHeader title={t.taxonomy.newRegion} />
          <CardBody>
            <form action={createRegionAction}>
              <FormError message={errorMessage ?? null} />
              <FormRow
                label={t.columns.name}
                htmlFor="name"
                hint="Az azonosítót a rendszer képzi a névből."
              >
                <Input id="name" name="name" required minLength={2} maxLength={80} />
              </FormRow>
              <Button type="submit" className="mt-3">
                {t.common.save}
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </>
  );
}

