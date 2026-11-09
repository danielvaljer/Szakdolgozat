import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FormError, Input } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { updateFieldSettingsAction } from "@/server/actions/settings.actions";
import { getActor } from "@/server/auth/session";
import { listFieldSettings } from "@/server/services/settings";

/**
 * TESTRESZABÁS (admin): mely mezők látszanak a ruha űrlapján, melyik kötelező,
 * mi a megjelenő címkéje és milyen sorrendben jelenjenek meg.
 * A beállítás az adattárban él, ezért azonnal érvényes – és a szerver is ellenőrzi.
 */
export default async function CustomizationPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "settings:write")) redirect("/attekintes");

  const params = await searchParams;
  const errorKey = readParam(params, "hiba");
  const saved = readParam(params, "ok") === "1";
  const fields = listFieldSettings();

  return (
    <>
      <PageHeader title={t.settings.title} description={t.settings.subtitle} />

      <FormError message={errorKey ? t.errors[errorKey as ErrorKey] : null} />
      {saved ? (
        <p
          role="status"
          className="mb-3 rounded-sm border border-line bg-surface-muted px-3 py-2 text-sm text-ink"
        >
          {t.settings.saved}
        </p>
      ) : null}

      <form action={updateFieldSettingsAction}>
        <Card>
          <CardHeader title={t.settings.title} description={t.settings.hint} />
          <Table>
            <THead>
              <Tr>
                <Th className="hidden sm:table-cell">{t.settings.field}</Th>
                <Th>{t.settings.label}</Th>
                <Th className="text-center">{t.settings.visible}</Th>
                <Th className="text-center">{t.settings.required}</Th>
                <Th className="text-center">{t.settings.order}</Th>
              </Tr>
            </THead>
            <TBody>
              {fields.map((field) => (
                <Tr key={field.key}>
                  <Td className="hidden font-mono text-xs text-ink-muted sm:table-cell">{field.key}</Td>
                  <Td>
                    <Input
                      name={`label_${field.key}`}
                      defaultValue={field.label}
                      maxLength={40}
                      required
                      aria-label={`${field.key} – ${t.settings.label}`}
                      className="max-w-[220px]"
                    />
                  </Td>
                  <Td className="text-center">
                    <input
                      type="checkbox"
                      name={`visible_${field.key}`}
                      defaultChecked={field.visible}
                      aria-label={`${field.label} – ${t.settings.visible}`}
                      className="size-5 align-middle md:size-4"
                    />
                  </Td>
                  <Td className="text-center">
                    <input
                      type="checkbox"
                      name={`required_${field.key}`}
                      defaultChecked={field.required}
                      aria-label={`${field.label} – ${t.settings.required}`}
                      className="size-5 align-middle md:size-4"
                    />
                  </Td>
                  <Td className="text-center">
                    <Input
                      name={`order_${field.key}`}
                      type="number"
                      min={0}
                      max={99}
                      defaultValue={field.order}
                      aria-label={`${field.label} – ${t.settings.order}`}
                      className="mx-auto max-w-[80px] text-center"
                    />
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>

          <div className="flex flex-wrap items-center gap-2 border-t border-line p-3">
            <Button type="submit">{t.common.save}</Button>
            <span className="text-xs text-ink-muted">{t.settings.always}</span>
          </div>
        </Card>
      </form>

      <p className="mt-3 text-xs text-ink-muted">{t.settings.docs}</p>
    </>
  );
}
