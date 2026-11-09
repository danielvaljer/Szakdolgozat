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
  createGarmentTypeAction,
  deleteGarmentTypesAction,
  renameGarmentTypeAction,
} from "@/server/actions/taxonomy.actions";
import { getActor } from "@/server/auth/session";
import { listGarments } from "@/server/services/garments";
import { listGarmentTypes } from "@/server/services/taxonomy";

/**
 * Ruhatípusok kezelése (adminisztrátor).
 * A kód adja az azonosító előtagját, ezért létrehozás után nem változik – csak a név.
 */
export default async function GarmentTypesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "taxonomy:write")) redirect("/attekintes");

  const errorKey = readParam(await searchParams, "hiba");
  const errorMessage = errorKey ? t.errors[errorKey as ErrorKey] : null;

  const types = listGarmentTypes();
  const garments = listGarments();
  const usage = (code: string) => garments.filter((garment) => garment.typeCode === code).length;

  return (
    <>
      <PageHeader title={t.taxonomy.typesTitle} description={t.taxonomy.typesSubtitle} />

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader title={t.taxonomy.typesTitle} />
          <form id="tipus-torles" action={deleteGarmentTypesAction} />
          <Table>
            <THead>
              <Tr>
                <Th>
                  <SelectAllCheckbox formId="tipus-torles" label={t.taxonomy.selectAll} />
                </Th>
                <Th>{t.taxonomy.code}</Th>
                <Th>{t.columns.name}</Th>
                <Th className="text-right">{t.taxonomy.inUse}</Th>
              </Tr>
            </THead>
            <TBody>
              {types.map((type) => (
                <Tr key={type.code}>
                  <Td>
                    <input
                      type="checkbox"
                      form="tipus-torles"
                      name="kod"
                      value={type.code}
                      aria-label={`${type.code} kijelölése`}
                      className="size-5 align-middle md:size-4"
                    />
                  </Td>
                  <Td className="font-medium tabular-nums">{type.code}</Td>
                  <Td>
                    <form action={renameGarmentTypeAction} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input type="hidden" name="code" value={type.code} />
                      <Input
                        name="name"
                        defaultValue={type.name}
                        aria-label={`${type.code} ${t.columns.name}`}
                        maxLength={80}
                        required
                        className="max-w-[240px]"
                      />
                      <Button type="submit" variant="secondary" size="sm">
                        {t.taxonomy.rename}
                      </Button>
                    </form>
                  </Td>
                  <Td className="text-right tabular-nums text-ink-muted">{usage(type.code)}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
          <div className="flex flex-wrap items-center gap-2 border-t border-line p-3">
            <Button type="submit" form="tipus-torles" variant="danger" size="sm">
              {t.taxonomy.deleteSelected}
            </Button>
            <span className="text-xs text-ink-muted">{t.taxonomy.deleteHint}</span>
          </div>
        </Card>

        <Card>
          <CardHeader title={t.taxonomy.newType} />
          <CardBody>
            <form action={createGarmentTypeAction}>
              <FormError message={errorMessage ?? null} />
              <div className="flex flex-col gap-3">
                <FormRow label={t.taxonomy.code} htmlFor="code" hint="2–4 nagybetű, pl. ING">
                  <Input id="code" name="code" required minLength={2} maxLength={4} className="uppercase" />
                </FormRow>
                <FormRow label={t.columns.name} htmlFor="name">
                  <Input id="name" name="name" required minLength={2} maxLength={80} />
                </FormRow>
              </div>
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

