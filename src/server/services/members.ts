import { requirePermission } from "@/lib/permissions";
import { fail, ok, type Result } from "@/lib/result";
import type { Actor, Member } from "@/lib/types";
import { addLog, diffChanges } from "@/server/db/audit";
import { mutateDb, readDb } from "@/server/db/store";
import { memberInputSchema } from "@/server/services/member.schema";

const LOGGED_FIELDS = ["name", "email", "phone"];

export function listMembers(): readonly Member[] {
  return readDb().members;
}

export function getMember(id: string): Member | undefined {
  return readDb().members.find((member) => member.id === id);
}

function nextMemberId(existing: readonly Member[]): string {
  let max = 0;
  for (const member of existing) {
    const value = Number(member.id.replace(/\D/g, ""));
    if (Number.isFinite(value) && value > max) max = value;
  }
  return `M-${String(max + 1).padStart(4, "0")}`;
}

export function createMember(actor: Actor | null, raw: unknown): Result<Member> {
  const allowed = requirePermission(actor, "member:write");
  if (!allowed.ok) return allowed;

  const parsed = memberInputSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");
  const input = parsed.data;

  return mutateDb((db) => {
    const member: Member = {
      id: nextMemberId(db.members),
      name: input.name,
      email: input.email,
      phone: input.phone ?? "",
      active: true,
      memberSince: new Date().toISOString().slice(0, 10),
    };

    db.members.push(member);
    addLog(db, allowed.value, "create", "member", member.name, [
      { field: "email", from: "", to: member.email },
    ]);

    return ok(member);
  });
}

export function updateMember(actor: Actor | null, id: string, raw: unknown): Result<Member> {
  const allowed = requirePermission(actor, "member:write");
  if (!allowed.ok) return allowed;

  const parsed = memberInputSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");
  const input = parsed.data;

  return mutateDb((db) => {
    const member = db.members.find((item) => item.id === id);
    if (!member) return fail("notFound");

    const before = { ...member };
    member.name = input.name;
    member.email = input.email;
    member.phone = input.phone ?? "";

    const changes = diffChanges(before, member, LOGGED_FIELDS);
    if (changes.length > 0) addLog(db, allowed.value, "update", "member", member.name, changes);

    return ok(member);
  });
}

/** Törlés helyett deaktiválás: a korábbi kölcsönzések hivatkoznak a tagra. */
export function setMemberActive(actor: Actor | null, id: string, active: boolean): Result<Member> {
  const allowed = requirePermission(actor, "member:write");
  if (!allowed.ok) return allowed;

  return mutateDb((db) => {
    const member = db.members.find((item) => item.id === id);
    if (!member) return fail("notFound");

    const wasActive = member.active;
    member.active = active;
    if (wasActive !== active) {
      addLog(db, allowed.value, active ? "activate" : "deactivate", "member", member.name);
    }

    return ok(member);
  });
}
