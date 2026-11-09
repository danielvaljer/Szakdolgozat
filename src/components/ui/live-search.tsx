"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Input } from "@/components/ui/form";
import { IconSearch } from "@/components/ui/icons";
import { cn } from "@/components/ui/cn";

/**
 * ÉLŐ KERESÉS: gépelés közben, 250 ms szünet után magától keres – nem kell Entert nyomni.
 * Hogyan:
 *   1. a mező értéke React-state (azonnal látszik a gépelés),
 *   2. a várakozás letelte után az URL-t cseréljük (`router.replace`) – ezért a szűrők,
 *      a lapozás és a vissza gomb továbbra is működik,
 *   3. az űrlapon belül van, ezért JavaScript nélkül az Enter ugyanúgy keres.
 */
const DEBOUNCE_MS = 250;

export interface LiveSearchProps {
  /** Az URL-paraméter neve (alapból `q`). */
  param?: string;
  defaultValue: string;
  placeholder: string;
  ariaLabel: string;
  id?: string;
  className?: string;
}

export function LiveSearch({
  param = "q",
  defaultValue,
  placeholder,
  ariaLabel,
  id,
  className,
}: LiveSearchProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [value, setValue] = useState(defaultValue);
  const [pending, startTransition] = useTransition();
  /** Az utolsó érték, amit már átírtunk az URL-be – ezzel nem indítunk fölösleges kört. */
  const sent = useRef(defaultValue);

  /* Ha az URL más módon változik (pl. „szűrők törlése”), a mező kövesse. */
  const fromUrl = searchParams.get(param) ?? "";
  useEffect(() => {
    if (fromUrl !== sent.current) {
      sent.current = fromUrl;
      setValue(fromUrl);
    }
  }, [fromUrl]);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === sent.current) return;

    const timer = setTimeout(() => {
      sent.current = trimmed;

      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set(param, trimmed);
      else params.delete(param);
      params.delete("oldal");

      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value, param, pathname, router, searchParams]);

  return (
    <div className={cn("relative", className)}>
      <IconSearch
        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
        width={16}
        height={16}
      />
      <Input
        id={id}
        name={param}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoComplete="off"
        className="pl-9 pr-9"
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-ink-muted transition-opacity",
          pending ? "opacity-100" : "opacity-0",
        )}
      >
        …
      </span>
    </div>
  );
}
