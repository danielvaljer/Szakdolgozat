import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { GarmentFields } from "@/components/ruhak/garment-fields";
import { Button, buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FormError } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { deleteGarmentAction, updateGarmentAction } from "@/server/actions/garment.actions";
import { getActor } from "@/server/auth/session";
import { getGarment } from "@/server/services/garments";
import { listFieldSettings } from "@/server/services/settings";
import { listGarmentTypes, listRegions, typeName } from "@/server/services/taxonomy";

/** Ruha szerkesztése és törlése. Az azonosító nem módosítható. */
export default async function EditGarmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ kod: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "garment:write")) redirect("/ruhak");

  const { kod } = await params;
  const garment = getGarment(kod);
  if (!garment) notFound();

  const errorKey = readParam(await searchParams, "hiba");
  const errorMessage = errorKey ? t.errors[errorKey as ErrorKey] : null;

  const types = listGarmentTypes();
  const regions = listRegions();
  const fields = listFieldSettings();

  return (
    <>
      <PageHeader
        title={`${garment.inventoryCode} – ${t.garments.editTitle}`}
        description={`${typeName(garment.typeCode)} · ${t.garments.detailTitle}`}
        action={
          <Link href={`/ruhak/${garment.inventoryCode}`} className={buttonClass("ghost")}>
            {t.common.back}
          </Link>
        }
      />

      <form action={updateGarmentAction} className="max-w-[760px]">
        <input type="hidden" name="inventoryCode" value={garment.inventoryCode} />

        <Card>
          <CardHeader
            title={t.garments.autoCodeHint}
            description={`${garment.inventoryCode} – nem módosítható.`}
          />
          <CardBody>
            <FormError message={errorMessage ?? null} />
            <GarmentFields fields={fields} types={types} regions={regions} values={garment} />
          </CardBody>
        </Card>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit">{t.common.save}</Button>
          <Link href={`/ruhak/${garment.inventoryCode}`} className={buttonClass("secondary")}>
            {t.common.cancel}
          </Link>
        </div>
      </form>

      {can(actor.role, "garment:delete") ? (
        <div className="mt-6 max-w-[760px] rounded-md border border-line bg-surface p-4">
          <p className="text-sm font-medium text-ink">{t.garments.delete}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{t.garments.deleteHint}</p>
          <form action={deleteGarmentAction} className="mt-3">
            <input type="hidden" name="inventoryCode" value={garment.inventoryCode} />
            <Button type="submit" variant="danger" size="sm">
              {t.garments.delete}
            </Button>
          </form>
        </div>
      ) : null}
    </>
  );
}
