import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Button, buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { FormError, FormRow, Input } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n/hu";
import { can } from "@/lib/permissions";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { updateMemberAction } from "@/server/actions/member.actions";
import { getActor } from "@/server/auth/session";
import { getMember } from "@/server/services/members";

/** Tag szerkesztése (a tagok listájából és az adatlapról is ide lehet jutni). */
export default async function EditMemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (!actor || !can(actor.role, "member:write")) redirect("/tagok");

  const { id } = await params;
  const member = getMember(id);
  if (!member) notFound();

  const errorKey = readParam(await searchParams, "hiba");
  const errorMessage = errorKey ? t.errors[errorKey as ErrorKey] : null;

  return (
    <>
      <PageHeader
        title={`${member.name} – ${t.members.editTitle}`}
        description={member.id}
        action={
          <Link href={`/tagok/${member.id}`} className={buttonClass("ghost")}>
            {t.common.back}
          </Link>
        }
      />

      <form action={updateMemberAction} className="max-w-[640px]">
        <input type="hidden" name="id" value={member.id} />

        <Card>
          <CardHeader title={t.members.editTitle} />
          <CardBody>
            <FormError message={errorMessage ?? null} />

            <div className="grid gap-4">
              <FormRow label={t.columns.name} htmlFor="name">
                <Input
                  id="name"
                  name="name"
                  defaultValue={member.name}
                  required
                  minLength={3}
                  maxLength={120}
                />
              </FormRow>
              <FormRow label={t.columns.email} htmlFor="email">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={member.email}
                  required
                  maxLength={160}
                />
              </FormRow>
              <FormRow label={t.columns.phone} htmlFor="phone">
                <Input id="phone" name="phone" defaultValue={member.phone} maxLength={40} />
              </FormRow>
            </div>
          </CardBody>
        </Card>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit">{t.common.save}</Button>
          <Link href={`/tagok/${member.id}`} className={buttonClass("secondary")}>
            {t.common.cancel}
          </Link>
        </div>
      </form>
    </>
  );
}
