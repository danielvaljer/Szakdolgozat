import Link from "next/link";
import { redirect } from "next/navigation";
import { Button, buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FormError, FormRow, Input } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { createMemberAction } from "@/server/actions/member.actions";
import { getActor } from "@/server/auth/session";

/** Új tag felvétele. A beküldés szerver akció – mentés után a tag adatlapjára visz. */
export default async function NewMemberPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "member:write")) redirect("/tagok");

  const errorKey = readParam(await searchParams, "hiba");
  const errorMessage = errorKey ? t.errors[errorKey as ErrorKey] : null;

  return (
    <>
      <PageHeader
        title={t.members.newTitle}
        description={t.members.subtitle}
        action={
          <Link href="/tagok" className={buttonClass("ghost")}>
            {t.common.back}
          </Link>
        }
      />

      <form action={createMemberAction} className="max-w-[640px]">
        <Card>
          <CardHeader title={t.members.newTitle} />
          <CardBody>
            <FormError message={errorMessage ?? null} />

            <div className="grid gap-4">
              <FormRow label={t.columns.name} htmlFor="name">
                <Input id="name" name="name" required minLength={3} maxLength={120} />
              </FormRow>
              <FormRow label={t.columns.email} htmlFor="email" hint="Ez az értesítések címe is lesz.">
                <Input id="email" name="email" type="email" required maxLength={160} />
              </FormRow>
              <FormRow label={t.columns.phone} htmlFor="phone">
                <Input id="phone" name="phone" maxLength={40} placeholder="+36 30 123 4567" />
              </FormRow>
            </div>
          </CardBody>
        </Card>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit">{t.common.save}</Button>
          <Link href="/tagok" className={buttonClass("secondary")}>
            {t.common.cancel}
          </Link>
        </div>
      </form>
    </>
  );
}
