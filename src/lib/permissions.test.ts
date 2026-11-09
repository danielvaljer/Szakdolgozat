import { describe, expect, it } from "vitest";
import { can, requirePermission } from "./permissions";
import type { Actor } from "./types";

const admin: Actor = { name: "Admin Anna", role: "admin" };
const inventory: Actor = { name: "Leltáros Lajos", role: "inventory" };
const member: Actor = { name: "Tag Tamás", role: "member" };

describe("can", () => {
  it("az adminisztrátor mindent tud", () => {
    expect(can("admin", "garment:write")).toBe(true);
    expect(can("admin", "taxonomy:write")).toBe(true);
    expect(can("admin", "log:read")).toBe(true);
  });

  it("a leltáros ruhát és tagot kezel, de törzsadatot nem", () => {
    expect(can("inventory", "garment:write")).toBe(true);
    expect(can("inventory", "member:write")).toBe(true);
    expect(can("inventory", "taxonomy:write")).toBe(false);
  });

  it("a tag csak olvasni tud", () => {
    expect(can("member", "garment:read")).toBe(true);
    expect(can("member", "garment:write")).toBe(false);
    expect(can("member", "member:read")).toBe(false);
  });
});

describe("requirePermission", () => {
  it("bejelentkezés nélkül nincs jogosultság", () => {
    const result = requirePermission(null, "garment:read");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("unauthenticated");
  });

  it("tiltott műveletnél hibát ad vissza, nem kivételt dob", () => {
    const result = requirePermission(member, "garment:write");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("forbidden");
  });

  it("engedélyezett műveletnél visszaadja a felhasználót", () => {
    const result = requirePermission(inventory, "garment:write");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.name).toBe("Leltáros Lajos");
  });
});
