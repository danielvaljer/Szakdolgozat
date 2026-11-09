import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormError, FormRow, Input, Select } from "@/components/ui/form";
import { BrandMark } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { t } from "@/lib/i18n/hu";
import { readParam, type RawSearchParams } from "@/lib/query";
import type { ErrorKey } from "@/lib/result";
import { loginAction } from "@/server/actions/auth.actions";
import { getActor } from "@/server/auth/session";

/**
 * Bejelentkezés: saját elrendezés, váz nélkül (route group: (auth)).
 * A beküldés szerver akció – JavaScript nélkül is működik.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const actor = await getActor();
  if (actor) redirect("/attekintes");

  const errorKey = readParam(await searchParams, "hiba");
  const errorMessage = errorKey ? t.errors[errorKey as ErrorKey] : null;

  return (
    <div className="grid min-h-svh place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandMark className="size-8" />
            <div className="leading-tight">
              <p className="text-sm font-semibold text-ink">{t.app.name}</p>
              <p className="text-xs text-ink-muted">{t.app.tagline}</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <form action={loginAction} className="rounded-md border border-line bg-surface p-5">
          <h1 className="text-lg font-semibold text-ink">{t.auth.title}</h1>
          <p className="mt-0.5 text-sm text-ink-muted">{t.auth.subtitle}</p>

          <div className="mt-4">
            <FormError message={errorMessage ?? null} />
            <div className="flex flex-col gap-3">
              <FormRow label={t.auth.name} htmlFor="name">
                <Input id="name" name="name" autoComplete="name" placeholder="Nagy Anna" required />
              </FormRow>
              <FormRow label={t.auth.role} htmlFor="role">
                <Select id="role" name="role" defaultValue="inventory">
                  <option value="admin">{t.roles.admin}</option>
                  <option value="inventory">{t.roles.inventory}</option>
                  <option value="member">{t.roles.member}</option>
                </Select>
              </FormRow>
            </div>
          </div>

          <Button type="submit" className="mt-4 w-full">
            {t.auth.submit}
          </Button>

          <p className="mt-3 text-xs text-ink-muted">{t.auth.demoHint}</p>
        </form>

        <p className="mt-3 text-xs text-ink-muted">{t.app.demoNotice}</p>
      </div>
    </div>
  );
}

