"use client";

/**
 * „Mind kijelölése” jelölőnégyzet egy listához.
 * A sorok jelölőnégyzetei a `form` ATTRIBÚTUMMAL kapcsolódnak az űrlaphoz
 * (így nem kell egymásba ágyazni az űrlapokat), ezért itt is attribútum alapján keresünk.
 */
export function SelectAllCheckbox({ formId, label }: { formId: string; label: string }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      className="size-5 align-middle md:size-4"
      onChange={(event) => {
        const checked = event.currentTarget.checked;
        document
          .querySelectorAll<HTMLInputElement>(`input[type="checkbox"][form="${formId}"]`)
          .forEach((box) => {
            box.checked = checked;
          });
      }}
    />
  );
}
