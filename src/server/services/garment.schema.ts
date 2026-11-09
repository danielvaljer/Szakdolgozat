import { z } from "zod";
import { CONDITION_OPTIONS } from "@/lib/options";

/** A ruha felvételének/szerkesztésének bemenete. A rendszer határa – itt ellenőrzünk. */
export const garmentInputSchema = z.object({
  typeCode: z.string().trim().min(1),
  regionSlug: z.string().trim().min(1),
  /** Nem kötelező mezők: üresen hagyva `null`. */
  size: z.string().trim().max(20).nullable(),
  color: z.string().trim().max(60).nullable(),
  label: z.string().trim().max(60).nullable(),
  condition: z.enum(CONDITION_OPTIONS as [string, ...string[]]),
  value: z.number().int().min(0).max(10_000_000).nullable(),
  notes: z.string().trim().max(500).nullable(),
  /** Kézzel megadott azonosító – üresen hagyva a rendszer generálja. */
  inventoryCode: z.string().trim().max(20).nullable(),
});

export type GarmentInput = z.infer<typeof garmentInputSchema>;
