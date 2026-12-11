import { z } from "zod";
import { CONDITION_OPTIONS } from "@/lib/options";

/** Kiadás bemenete: egy tag + legalább egy ruha + nem kötelező határidő. */
export const issueLoansSchema = z.object({
  memberId: z.string().trim().min(1),
  inventoryCodes: z.array(z.string().trim().min(1)).min(1),
  dueAt: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
});

/** Visszavétel kimenete: raktárba vissza (kiadható), javításra vár, vagy elveszett. */
export const RETURN_OUTCOMES = ["available", "repair", "lost"] as const;

export const returnLoanSchema = z.object({
  loanId: z.string().trim().min(1),
  conditionIn: z.enum(CONDITION_OPTIONS as [string, ...string[]]),
  outcome: z.enum(RETURN_OUTCOMES),
  notes: z.string().trim().max(500).nullable(),
});
