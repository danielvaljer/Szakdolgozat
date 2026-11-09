import { z } from "zod";

/** Ruhatípus: rövid kód (ez lesz az azonosító előtagja) + megnevezés. */
export const garmentTypeInputSchema = z.object({
  code: z.string().trim().min(2).max(4),
  name: z.string().trim().min(2).max(80),
});

/** Tájegység: csak megnevezés, az azonosítót a rendszer képzi a névből. */
export const regionInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export type GarmentTypeInput = z.infer<typeof garmentTypeInputSchema>;
export type RegionInput = z.infer<typeof regionInputSchema>;
