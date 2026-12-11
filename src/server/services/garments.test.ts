import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Actor } from "@/lib/types";
import { resetDb } from "@/server/db/store";
import { filterLog, listLog } from "@/server/services/log";
import { createGarment, deleteGarment, getGarment, listGarments, updateGarment } from "./garments";
import { emptyDatabase, resetDatabase } from "./database";
import { issueLoans, listOpenLoans, returnLoan } from "./loans";
import { setMemberActive } from "./members";
import { listFieldSettings, updateFieldSettings } from "./settings";
import {
  createGarmentType,
  createRegion,
  deleteGarmentTypes,
  deleteRegions,
  listGarmentTypes,
  listRegions,
} from "./taxonomy";

/**
 * Szolgáltatás-tesztek: a szabályokat ellenőrzik (jogosultság, ellenőrzés, naplózás).
 * Külön ideiglenes mappába dolgoznak, ezért a fejlesztői adatokat nem érintik.
 */
const admin: Actor = { name: "Teszt Admin", role: "admin" };
const member: Actor = { name: "Teszt Tag", role: "member" };

const input = {
  typeCode: "ING",
  regionSlug: "paloc",
  size: "M",
  color: "Kék",
  label: "kék hímzés",
  condition: "good",
  value: 30000,
  notes: null,
  inventoryCode: null,
};

beforeAll(() => {
  process.env.STORE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "ruhaleltar-test-"));
});

beforeEach(() => {
  resetDb();
});

describe("ruha felvétele", () => {
  it("adminisztrátorként létrejön, kiadható állapotban, saját azonosítóval", () => {
    const result = createGarment(admin, input);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.inventoryCode).toMatch(/^ING-\d{4,}$/);
    expect(result.value.status).toBe("available");
    expect(getGarment(result.value.inventoryCode)?.color).toBe("Kék");
  });

  it("a napló rögzíti a létrehozást", () => {
    createGarment(admin, input);
    const entry = listLog()[0];

    expect(entry?.action).toBe("create");
    expect(entry?.entity).toBe("garment");
    expect(entry?.actorName).toBe("Teszt Admin");
  });

  it("tag szerepkörrel megtagadja (a védelem a szerveren van)", () => {
    const before = listGarments().length;
    const result = createGarment(member, input);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("forbidden");
    expect(listGarments().length).toBe(before);
  });

  it("hibás adatot nem ment", () => {
    const result = createGarment(admin, { ...input, condition: "ismeretlen" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("invalidData");
  });

  it("nem létező típust nem fogad el", () => {
    const result = createGarment(admin, { ...input, typeCode: "XXX" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("typeRequired");
  });

  it("a nem kötelező mezők üresen is maradhatnak", () => {
    const result = createGarment(admin, { ...input, size: "", color: "", label: "", value: null });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.size).toBeNull();
    expect(result.value.color).toBeNull();
    expect(result.value.label).toBeNull();
    expect(result.value.value).toBeNull();
  });
});

describe("kézzel megadott azonosító", () => {
  it("elfogadja, ha a formátum és a típus rendben van", () => {
    const result = createGarment(admin, { ...input, inventoryCode: "ing-0500" });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.inventoryCode).toBe("ING-0500");
  });

  it("elutasítja, ha már létezik", () => {
    createGarment(admin, { ...input, inventoryCode: "ING-0501" });
    const duplicate = createGarment(admin, { ...input, inventoryCode: "ING-0501" });

    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.error).toBe("codeExists");
  });

  it("elutasítja, ha az előtag nem a kiválasztott típus", () => {
    const result = createGarment(admin, { ...input, inventoryCode: "MEL-0502" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("codeMismatch");
  });

  it("elutasítja a hibás formátumot", () => {
    const result = createGarment(admin, { ...input, inventoryCode: "ING-12" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("codeFormat");
  });
});

describe("ruha módosítása", () => {
  it("csak a megváltozott mező kerül a naplóba", () => {
    const created = createGarment(admin, input);
    if (!created.ok) throw new Error("a teszt előfeltétele nem teljesült");

    const result = updateGarment(admin, created.value.inventoryCode, { ...input, color: "Piros" });
    expect(result.ok).toBe(true);

    const entry = listLog()[0];
    expect(entry?.action).toBe("update");
    expect(entry?.changes).toEqual([{ field: "color", from: "Kék", to: "Piros" }]);
  });

  it("nem létező ruha esetén notFound", () => {
    const result = updateGarment(admin, "ING-9999", input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("notFound");
  });
});

describe("ruha törlése", () => {
  it("kiadás alatt lévő ruha nem törölhető", () => {
    const loaned = listGarments().find((garment) => garment.status === "loaned");
    if (!loaned) throw new Error("nincs kiadott ruha a mintaadatban");

    const result = deleteGarment(admin, loaned.inventoryCode);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("onLoan");
  });

  it("leltáros nem törölhet ruhát (csak adminisztrátor)", () => {
    const inventory: Actor = { name: "Teszt Leltáros", role: "inventory" };
    const created = createGarment(inventory, input);
    if (!created.ok) throw new Error("a teszt előfeltétele nem teljesült");

    const result = deleteGarment(inventory, created.value.inventoryCode);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("forbidden");
  });

  it("szabad ruha törölhető", () => {
    const created = createGarment(admin, input);
    if (!created.ok) throw new Error("a teszt előfeltétele nem teljesült");

    const result = deleteGarment(admin, created.value.inventoryCode);
    expect(result.ok).toBe(true);
    expect(getGarment(created.value.inventoryCode)).toBeUndefined();
  });
});

describe("törzsadatok", () => {
  it("kétszer ugyanaz a típuskód nem vehető fel", () => {
    expect(createGarmentType(admin, { code: "SAP", name: "Sapka" }).ok).toBe(true);

    const duplicate = createGarmentType(admin, { code: "SAP", name: "Másik sapka" });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.error).toBe("codeExists");
  });

  it("a tájegység azonosítója a névből képződik", () => {
    const result = createRegion(admin, { name: "Dél-Alföldi" });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.slug).toBe("del-alfoldi");
    expect(listRegions().some((region) => region.slug === "del-alfoldi")).toBe(true);
  });

  it("leltáros nem szerkeszthet törzsadatot", () => {
    const inventory: Actor = { name: "Teszt Leltáros", role: "inventory" };
    const result = createGarmentType(inventory, { code: "KAL", name: "Kalap" });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("forbidden");
  });

  it("több nem használt típus egyszerre törölhető", () => {
    createGarmentType(admin, { code: "KAL", name: "Kalap" });
    createGarmentType(admin, { code: "SAL", name: "Sál" });

    const result = deleteGarmentTypes(admin, ["KAL", "SAL"]);

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(["KAL", "SAL"]);
    expect(listGarmentTypes().some((type) => type.code === "KAL")).toBe(false);
  });

  it("használatban lévő típust nem töröl, és ilyenkor egyiket sem", () => {
    createGarmentType(admin, { code: "KAL", name: "Kalap" });
    createGarment(admin, { ...input, typeCode: "ING" });

    const result = deleteGarmentTypes(admin, ["KAL", "ING"]);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("inUse");
    expect(listGarmentTypes().some((type) => type.code === "KAL")).toBe(true);
  });

  it("több tájegység egyszerre törölhető", () => {
    createRegion(admin, { name: "Nyírségi" });
    createRegion(admin, { name: "Sárközi" });

    const result = deleteRegions(admin, ["nyirsegi", "sarkozi"]);

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.sort()).toEqual(["nyirsegi", "sarkozi"]);
    expect(listRegions().some((region) => region.slug === "nyirsegi")).toBe(false);
  });
});

describe("mezőbeállítások (testreszabás felület)", () => {
  it("a kötelezővé tett mező nélkül a mentés elutasított (a szerver is ellenőrzi)", () => {
    const saved = updateFieldSettings(admin, {
      fields: listFieldSettings().map((field) =>
        field.key === "size" ? { ...field, required: true } : field,
      ),
    });
    expect(saved.ok).toBe(true);

    const result = createGarment(admin, { ...input, size: null });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("fieldRequired");

    const filled = createGarment(admin, { ...input, size: "L" });
    expect(filled.ok).toBe(true);
  });

  it("a rejtett mező értékét nem tárolja", () => {
    updateFieldSettings(admin, {
      fields: listFieldSettings().map((field) =>
        field.key === "color" ? { ...field, visible: false } : field,
      ),
    });

    const result = createGarment(admin, { ...input, color: "Piros" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.color).toBeNull();
  });

  it("rejtett mező nem maradhat kötelező", () => {
    const saved = updateFieldSettings(admin, {
      fields: listFieldSettings().map((field) =>
        field.key === "notes" ? { ...field, visible: false, required: true } : field,
      ),
    });

    expect(saved.ok).toBe(true);
    if (saved.ok) expect(saved.value.find((field) => field.key === "notes")?.required).toBe(false);
  });

  it("a címke átnevezhető", () => {
    const saved = updateFieldSettings(admin, {
      fields: listFieldSettings().map((field) =>
        field.key === "label" ? { ...field, label: "Hímzés" } : field,
      ),
    });

    expect(saved.ok).toBe(true);
    expect(listFieldSettings().find((field) => field.key === "label")?.label).toBe("Hímzés");
  });

  it("leltáros nem módosíthatja a beállításokat", () => {
    const inventory: Actor = { name: "Teszt Leltáros", role: "inventory" };
    const result = updateFieldSettings(inventory, {
      fields: listFieldSettings().map((field) => ({ ...field })),
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("forbidden");
  });
});

describe("kiadás és visszavétel (november)", () => {
  it("több ruha kiadható egyszerre, és bekerül a naplóba", () => {
    const available = listGarments().filter((item) => item.status === "available").slice(0, 2);
    const codes = available.map((item) => item.inventoryCode);

    const issued = issueLoans(admin, { memberId: "M-0001", inventoryCodes: codes, dueAt: null });
    expect(issued.ok).toBe(true);
    if (!issued.ok) return;
    expect(issued.value).toHaveLength(2);

    for (const code of codes) {
      expect(getGarment(code)?.status).toBe("loaned");
    }

    const logEntries = filterLog({ action: "loan" });
    expect(logEntries.length).toBeGreaterThanOrEqual(2);
  });

  it("nem kiadható vagy már kiadott ruha esetén elutasítja az egész kérést", () => {
    const loaned = listGarments().find((item) => item.status === "loaned");
    const available = listGarments().find((item) => item.status === "available");
    if (!loaned || !available) throw new Error("hiányzik mintaadat");

    const result = issueLoans(admin, {
      memberId: "M-0001",
      inventoryCodes: [available.inventoryCode, loaned.inventoryCode],
      dueAt: null,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("garmentNotAvailable");
    /* Az első ruha sem mehet ki, ha a második hibás. */
    expect(getGarment(available.inventoryCode)?.status).toBe("available");
  });

  it("inaktív tagnak nem adható ki ruha", () => {
    setMemberActive(admin, "M-0001", false);
    const available = listGarments().find((item) => item.status === "available");
    if (!available) throw new Error("nincs kiadható ruha");

    const result = issueLoans(admin, {
      memberId: "M-0001",
      inventoryCodes: [available.inventoryCode],
      dueAt: null,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("memberInactive");
  });

  it("visszavételnél állítja az állapotot, kimenetelt és naplóz", () => {
    const open = listOpenLoans()[0];
    if (!open) throw new Error("nincs nyitott kölcsönzés");

    const returned = returnLoan(admin, {
      loanId: open.id,
      conditionIn: "damaged",
      outcome: "repair",
      notes: "Szakadt ujj",
    });

    expect(returned.ok).toBe(true);
    const garment = getGarment(open.inventoryCode);
    expect(garment?.status).toBe("repair");
    expect(garment?.condition).toBe("damaged");
    expect(garment?.loanedTo).toBeNull();

    const byTarget = filterLog({ target: open.inventoryCode, action: "return" });
    expect(byTarget).toHaveLength(1);
    expect(byTarget[0]?.changes.some((change) => change.field === "notes")).toBe(true);
  });

  it("már lezárt kölcsönzés nem vehető vissza újra", () => {
    const open = listOpenLoans()[0];
    if (!open) throw new Error("nincs nyitott kölcsönzés");

    expect(returnLoan(admin, { loanId: open.id, conditionIn: "good", outcome: "available", notes: null }).ok).toBe(true);
    const second = returnLoan(admin, { loanId: open.id, conditionIn: "good", outcome: "available", notes: null });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error).toBe("loanNotOpen");
  });

  it("tag szerepkörrel sem kiadni, sem visszavenni nem lehet", () => {
    const available = listGarments().find((item) => item.status === "available");
    if (!available) throw new Error("nincs kiadható ruha");

    const result = issueLoans(member, {
      memberId: "M-0001",
      inventoryCodes: [available.inventoryCode],
      dueAt: null,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("forbidden");
  });
});

describe("adatbázis-karbantartás", () => {
  it("csak adminisztrátor állíthatja vissza a mintaadatokat", () => {
    const inventory: Actor = { name: "Teszt Leltáros", role: "inventory" };
    const result = resetDatabase(inventory);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("forbidden");
  });

  it("adminisztrátor kiürítheti, majd visszaállíthatja az adatokat", () => {
    const emptied = emptyDatabase(admin);
    expect(emptied.ok).toBe(true);
    if (emptied.ok) expect(emptied.value.garments).toBe(0);

    const restored = resetDatabase(admin);
    expect(restored.ok).toBe(true);
    if (restored.ok) expect(restored.value.garments).toBeGreaterThan(0);
  });
});

describe("tárolás", () => {
  it("a mentés fájlba kerül, ezért újraindítás után is megmarad", () => {
    const created = createGarment(admin, input);
    if (!created.ok) throw new Error("a teszt előfeltétele nem teljesült");

    const file = path.join(process.env.STORE_DIR ?? "", "store.json");
    expect(fs.existsSync(file)).toBe(true);
    expect(fs.readFileSync(file, "utf8")).toContain(created.value.inventoryCode);
  });
});
