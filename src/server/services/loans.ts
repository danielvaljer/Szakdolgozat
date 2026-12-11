import { requirePermission } from "@/lib/permissions";
import { fail, ok, type Result } from "@/lib/result";
import type { Actor, GarmentCondition, GarmentStatus, Loan, LogChange } from "@/lib/types";
import { addLog } from "@/server/db/audit";
import { mutateDb, readDb } from "@/server/db/store";
import { issueLoansSchema, returnLoanSchema } from "@/server/services/loan.schema";

/**
 * Kiadás és visszavétel.
 * Szabályok:
 *   - kiadni csak aktív tagnak és „kiadható” státuszú ruhából lehet,
 *   - egy ruhán egyszerre csak egy nyitott kölcsönzés lehet,
 *   - visszavételkor rögzítjük az állapotot és a kimenetelt (raktár / javítás / elveszett).
 */

export function listOpenLoans(): readonly Loan[] {
  return readDb()
    .loans.filter((loan) => loan.returnedAt === null)
    .sort((left, right) => (left.dueAt ?? "9999-12-31").localeCompare(right.dueAt ?? "9999-12-31"));
}

function nextLoanId(existing: readonly Loan[]): string {
  let max = 0;
  for (const loan of existing) {
    const value = Number(loan.id.replace(/\D/g, ""));
    if (Number.isFinite(value) && value > max) max = value;
  }
  return `L-${String(max + 1).padStart(4, "0")}`;
}

export function issueLoans(actor: Actor | null, raw: unknown): Result<Loan[]> {
  const allowed = requirePermission(actor, "loan:write");
  if (!allowed.ok) return allowed;

  const parsed = issueLoansSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");
  const input = parsed.data;

  const today = new Date().toISOString().slice(0, 10);
  if (input.dueAt && input.dueAt < today) return fail("invalidDueDate");

  const codes = [...new Set(input.inventoryCodes.map((code) => code.trim().toUpperCase()))];
  if (codes.length === 0) return fail("noGarmentSelected");

  return mutateDb((db) => {
    const member = db.members.find((item) => item.id === input.memberId);
    if (!member) return fail("notFound");
    if (!member.active) return fail("memberInactive");

    /* Először minden kiválasztott ruhát ellenőrzünk: ha egy is hibás, egyik sem megy ki. */
    const targets = codes.map((code) => db.garments.find((item) => item.inventoryCode === code));
    if (targets.some((item) => !item || item.status !== "available")) {
      return fail("garmentNotAvailable");
    }

    const created: Loan[] = [];
    for (const garment of targets) {
      if (!garment) continue;

      const loan: Loan = {
        id: nextLoanId(db.loans),
        inventoryCode: garment.inventoryCode,
        memberId: member.id,
        memberName: member.name,
        loanedAt: today,
        returnedAt: null,
        dueAt: input.dueAt,
        conditionOut: garment.condition,
      };

      db.loans.push(loan);
      garment.status = "loaned";
      garment.loanedTo = member.name;
      garment.dueAt = input.dueAt;

      addLog(db, allowed.value, "loan", "loan", garment.inventoryCode, [
        { field: "member", from: "", to: member.name },
        { field: "status", from: "available", to: "loaned" },
        ...(input.dueAt ? [{ field: "dueAt", from: "", to: input.dueAt }] : []),
      ]);

      created.push(loan);
    }

    return ok(created);
  });
}

export function returnLoan(actor: Actor | null, raw: unknown): Result<Loan> {
  const allowed = requirePermission(actor, "loan:write");
  if (!allowed.ok) return allowed;

  const parsed = returnLoanSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");
  const input = parsed.data;

  const today = new Date().toISOString().slice(0, 10);

  return mutateDb((db) => {
    const loan = db.loans.find((item) => item.id === input.loanId);
    if (!loan) return fail("notFound");
    if (loan.returnedAt !== null) return fail("loanNotOpen");

    const garment = db.garments.find((item) => item.inventoryCode === loan.inventoryCode);
    if (!garment) return fail("notFound");

    const prevStatus = garment.status;
    const prevCondition = garment.condition;
    const nextStatus = input.outcome as GarmentStatus;
    const nextCondition = input.conditionIn as GarmentCondition;

    loan.returnedAt = today;
    loan.conditionIn = nextCondition;
    loan.notes = input.notes && input.notes.length > 0 ? input.notes : null;

    garment.status = nextStatus;
    garment.condition = nextCondition;
    garment.loanedTo = null;
    garment.dueAt = null;

    const changes: LogChange[] = [{ field: "status", from: prevStatus, to: nextStatus }];
    if (prevCondition !== nextCondition) {
      changes.push({ field: "condition", from: prevCondition, to: nextCondition });
    }
    if (loan.notes) {
      changes.push({ field: "notes", from: "", to: loan.notes });
    }

    addLog(db, allowed.value, "return", "loan", garment.inventoryCode, changes);

    return ok(loan);
  });
}
