import { z } from "zod";

/** Tag felvétele/szerkesztése. Az e-mail és a telefon formája is itt dől el. */
export const memberInputSchema = z.object({
  name: z.string().trim().min(3).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional(),
});

export type MemberInput = z.infer<typeof memberInputSchema>;
