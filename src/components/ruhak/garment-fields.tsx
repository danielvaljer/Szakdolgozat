import { Fragment, type ReactNode } from "react";
import { FormRow, Input, Select, Textarea } from "@/components/ui/form";
import { t } from "@/lib/i18n/hu";
import { SIZE_OPTIONS } from "@/lib/options";
import type { FieldSetting, Garment, GarmentType, Region } from "@/lib/types";

/**
 * A ruha űrlap mezői EGY helyen, a beállításokból vezérelve.
 * Ha az admin egy mezőt kikapcsol, az itt nem jelenik meg; ha kötelezővé tesz,
 * a `required` attribútum bekerül – és ugyanezt a szerver is ellenőrzi.
 */
export interface GarmentFieldsProps {
  fields: readonly FieldSetting[];
  types: readonly GarmentType[];
  regions: readonly Region[];
  /** Szerkesztésnél a jelenlegi értékek. */
  values?: Partial<Garment>;
}

export function GarmentFields({ fields, types, regions, values = {} }: GarmentFieldsProps) {
  function caption(field: FieldSetting): string {
    return field.required ? field.label : `${field.label} (${t.garments.optional})`;
  }

  function renderField(field: FieldSetting): ReactNode {
    const required = field.required;
    const wide = field.key === "notes";

    switch (field.key) {
      case "label":
        return (
          <FormRow label={caption(field)} htmlFor="label" hint={t.garments.labelHint}>
            <Input
              id="label"
              name="label"
              defaultValue={values.label ?? ""}
              maxLength={60}
              required={required}
              placeholder="piros hímzés"
            />
          </FormRow>
        );
      case "size":
        return (
          <FormRow label={caption(field)} htmlFor="size">
            <Select id="size" name="size" defaultValue={values.size ?? ""} required={required}>
              <option value="">– nincs megadva –</option>
              {SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
          </FormRow>
        );
      case "color":
        return (
          <FormRow label={caption(field)} htmlFor="color">
            <Input
              id="color"
              name="color"
              defaultValue={values.color ?? ""}
              maxLength={60}
              required={required}
              placeholder="Piros"
            />
          </FormRow>
        );
      case "condition":
        return (
          <FormRow label={caption(field)} htmlFor="condition">
            <Select id="condition" name="condition" defaultValue={values.condition ?? "good"} required={required}>
              <option value="new">{t.condition.new}</option>
              <option value="good">{t.condition.good}</option>
              <option value="worn">{t.condition.worn}</option>
              <option value="damaged">{t.condition.damaged}</option>
            </Select>
          </FormRow>
        );
      case "value":
        return (
          <FormRow label={caption(field)} htmlFor="value" hint={t.garments.valueHint}>
            <Input
              id="value"
              name="value"
              type="number"
              min={0}
              step={500}
              defaultValue={values.value ?? ""}
              required={required}
              placeholder="25000"
            />
          </FormRow>
        );
      case "notes":
        return (
          <FormRow label={caption(field)} htmlFor="notes" className="sm:col-span-2">
            <Textarea
              id="notes"
              name="notes"
              maxLength={500}
              required={required}
              defaultValue={values.notes ?? ""}
              placeholder="Pl. kézzel hímzett, kis folt a szegélyen…"
            />
          </FormRow>
        );
      default:
        return null;
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormRow label={t.columns.type} htmlFor="typeCode">
        <Select id="typeCode" name="typeCode" defaultValue={values.typeCode ?? types[0]?.code ?? ""} required>
          {types.map((type) => (
            <option key={type.code} value={type.code}>
              {type.name} ({type.code})
            </option>
          ))}
        </Select>
      </FormRow>

      <FormRow label={t.columns.region} htmlFor="regionSlug">
        <Select
          id="regionSlug"
          name="regionSlug"
          defaultValue={values.regionSlug ?? regions[0]?.slug ?? ""}
          required
        >
          {regions.map((region) => (
            <option key={region.slug} value={region.slug}>
              {region.name}
            </option>
          ))}
        </Select>
      </FormRow>

      {fields
        .filter((field) => field.visible)
        .map((field) => (
          <Fragment key={field.key}>{renderField(field)}</Fragment>
        ))}
    </div>
  );
}
