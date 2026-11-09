import { z } from "zod";
import { FIELD_KEYS } from "@/lib/fields";

/** Mezőbeállítások (admin). A rendszer határa – itt ellenőrzünk. */
export const fieldSettingsInputSchema = z.object({
  fields: z
    .array(
      z.object({
        key: z.enum(FIELD_KEYS as [string, ...string[]]),
        label: z.string().trim().min(1).max(40),
        visible: z.boolean(),
        required: z.boolean(),
        order: z.number().int().min(0).max(99),
      }),
    )
    .min(1),
});

export type FieldSettingsInput = z.infer<typeof fieldSettingsInputSchema>;
