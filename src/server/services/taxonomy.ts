import { isValidTypeCode, slugify } from "@/lib/code";
import { requirePermission } from "@/lib/permissions";
import { fail, ok, type Result } from "@/lib/result";
import type { Actor, GarmentType, Region } from "@/lib/types";
import { addLog } from "@/server/db/audit";
import { mutateDb, readDb } from "@/server/db/store";
import { garmentTypeInputSchema, regionInputSchema } from "@/server/services/taxonomy.schema";

/**
 * Törzsadatok: ruhatípusok és tájegységek.
 * Törlés nincs – a régi ruhák és a napló hivatkoznak rájuk, ezért csak átnevezés van.
 */

export function listGarmentTypes(): readonly GarmentType[] {
  return readDb().garmentTypes;
}

export function listRegions(): readonly Region[] {
  return readDb().regions;
}

export function typeName(code: string): string {
  return readDb().garmentTypes.find((type) => type.code === code)?.name ?? code;
}

export function regionName(slug: string): string {
  return readDb().regions.find((region) => region.slug === slug)?.name ?? slug;
}

export function createGarmentType(actor: Actor | null, raw: unknown): Result<GarmentType> {
  const allowed = requirePermission(actor, "taxonomy:write");
  if (!allowed.ok) return allowed;

  const parsed = garmentTypeInputSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");

  const code = parsed.data.code.toUpperCase();
  if (!isValidTypeCode(code)) return fail("codeFormat");

  return mutateDb((db) => {
    if (db.garmentTypes.some((type) => type.code === code)) return fail("codeExists");

    const type: GarmentType = { code, name: parsed.data.name };
    db.garmentTypes.push(type);
    addLog(db, allowed.value, "create", "garmentType", code, [
      { field: "name", from: "", to: type.name },
    ]);

    return ok(type);
  });
}

export function renameGarmentType(actor: Actor | null, code: string, raw: unknown): Result<GarmentType> {
  const allowed = requirePermission(actor, "taxonomy:write");
  if (!allowed.ok) return allowed;

  const parsed = garmentTypeInputSchema.safeParse({ code, name: (raw as { name?: string })?.name });
  if (!parsed.success) return fail("invalidData");

  return mutateDb((db) => {
    const type = db.garmentTypes.find((item) => item.code === code.toUpperCase());
    if (!type) return fail("notFound");

    const before = type.name;
    type.name = parsed.data.name;
    if (before !== type.name) {
      addLog(db, allowed.value, "update", "garmentType", type.code, [
        { field: "name", from: before, to: type.name },
      ]);
    }

    return ok(type);
  });
}

export function createRegion(actor: Actor | null, raw: unknown): Result<Region> {
  const allowed = requirePermission(actor, "taxonomy:write");
  if (!allowed.ok) return allowed;

  const parsed = regionInputSchema.safeParse(raw);
  if (!parsed.success) return fail("invalidData");

  const slug = slugify(parsed.data.name);
  if (!slug) return fail("invalidData");

  return mutateDb((db) => {
    if (db.regions.some((region) => region.slug === slug)) return fail("codeExists");

    const region: Region = { slug, name: parsed.data.name };
    db.regions.push(region);
    addLog(db, allowed.value, "create", "region", slug, [
      { field: "name", from: "", to: region.name },
    ]);

    return ok(region);
  });
}

export function renameRegion(actor: Actor | null, slug: string, raw: unknown): Result<Region> {
  const allowed = requirePermission(actor, "taxonomy:write");
  if (!allowed.ok) return allowed;

  const parsed = regionInputSchema.safeParse({ name: (raw as { name?: string })?.name });
  if (!parsed.success) return fail("invalidData");

  return mutateDb((db) => {
    const region = db.regions.find((item) => item.slug === slug);
    if (!region) return fail("notFound");

    const before = region.name;
    region.name = parsed.data.name;
    if (before !== region.name) {
      addLog(db, allowed.value, "update", "region", region.slug, [
        { field: "name", from: before, to: region.name },
      ]);
    }

    return ok(region);
  });
}

/**
 * Több ruhatípus törlése egyszerre.
 * Szabály: ha bármelyik használatban van (van ilyen típusú ruha), EGYIKET sem töröljük –
 * így nem marad félkész állapot, és a felhasználó egyértelmű hibát kap.
 */
export function deleteGarmentTypes(actor: Actor | null, codes: readonly string[]): Result<string[]> {
  const allowed = requirePermission(actor, "taxonomy:write");
  if (!allowed.ok) return allowed;

  const wanted = [...new Set(codes.map((code) => code.trim().toUpperCase()).filter(Boolean))];
  if (wanted.length === 0) return fail("invalidData");

  return mutateDb((db) => {
    const existing = db.garmentTypes.filter((type) => wanted.includes(type.code));
    if (existing.length === 0) return fail("notFound");

    const used = existing.filter((type) => db.garments.some((garment) => garment.typeCode === type.code));
    if (used.length > 0) return fail("inUse");

    db.garmentTypes = db.garmentTypes.filter((type) => !wanted.includes(type.code));
    for (const type of existing) addLog(db, allowed.value, "delete", "garmentType", type.code);

    return ok(existing.map((type) => type.code));
  });
}

/** Több tájegység törlése egyszerre – ugyanazzal a szabállyal, mint a típusoknál. */
export function deleteRegions(actor: Actor | null, slugs: readonly string[]): Result<string[]> {
  const allowed = requirePermission(actor, "taxonomy:write");
  if (!allowed.ok) return allowed;

  const wanted = [...new Set(slugs.map((slug) => slug.trim()).filter(Boolean))];
  if (wanted.length === 0) return fail("invalidData");

  return mutateDb((db) => {
    const existing = db.regions.filter((region) => wanted.includes(region.slug));
    if (existing.length === 0) return fail("notFound");

    const used = existing.filter((region) =>
      db.garments.some((garment) => garment.regionSlug === region.slug),
    );
    if (used.length > 0) return fail("inUse");

    db.regions = db.regions.filter((region) => !wanted.includes(region.slug));
    for (const region of existing) addLog(db, allowed.value, "delete", "region", region.slug);

    return ok(existing.map((region) => region.slug));
  });
}
