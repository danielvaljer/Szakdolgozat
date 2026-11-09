import Link from "next/link";
import { redirect } from "next/navigation";
import { GarmentFields } from "@/components/ruhak/garment-fields";
import { Button, buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FormError, FormRow, Input } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { createGarmentAction } from "@/server/actions/garment.actions";
import { getActor } from "@/server/auth/session";
import { previewNextCode } from "@/server/services/garments";
import { listFieldSettings } from "@/server/services/settings";
import { listGarmentTypes, listRegions } from "@/server/services/taxonomy";

/**
 * Új ruha felvétele. A beküldés szerver akció – mentés után az adatlapra visz.
 * A mezők megjelenése és kötelezősége a `/beallitasok/testreszabes` beállításaiból jön.
 */
export default async function NewGarmentPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "garment:write")) redirect("/ruhak");

  const errorKey = readParam(await searchParams, "hiba");
  const errorMessage = errorKey ? t.errors[errorKey as ErrorKey] : null;

  const types = listGarmentTypes();
  const regions = listRegions();
  const fields = listFieldSettings();
  const exampleCode = types[0] ? previewNextCode(types[0].code) : "";

  return (
    <>
      <PageHeader
        title={t.garments.newTitle}
        description={t.garments.newSubtitle}
        action={
          <Link href="/ruhak" className={buttonClass("ghost")}>
            {t.common.back}
          </Link>
        }
      />

      <form action={createGarmentAction} className="max-w-[760px]">
        <Card>
          <CardHeader title={t.garments.newTitle} description={t.garments.newSubtitle} />
          <CardBody>
            <FormError message={errorMessage ?? null} />

            <div className="mb-4">
              <FormRow
                label={t.garments.manualCode}
                htmlFor="inventoryCode"
                hint={t.garments.manualCodeHint}
              >
                <Input
                  id="inventoryCode"
                  name="inventoryCode"
                  maxLength={20}
                  placeholder={exampleCode ? `pl. ${exampleCode}` : "pl. ING-0042"}
                  className="uppercase"
                />
              </FormRow>
            </div>

            <GarmentFields fields={fields} types={types} regions={regions} />
          </CardBody>
        </Card>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit">{t.common.save}</Button>
          <Link href="/ruhak" className={buttonClass("secondary")}>
            {t.common.cancel}
          </Link>
          <p className="text-xs text-ink-muted">
            {t.garments.autoCodeHint}: {exampleCode ? `pl. ${exampleCode}` : "–"}
          </p>
        </div>
      </form>
    </>
  );
}
