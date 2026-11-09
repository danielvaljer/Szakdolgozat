# Testreszabhatósági útmutató

> **Kinek szól?** Ha a rendszert később **más területen** használják (pl. jelmeztár, eszköztár, könyvtár),
> és a mezőket/típusokat módosítani kell – vagy ha a fejlesztő új oszlopot vezet be.
> **Cél:** a séma módosítása **kiszámítható, ellenőrizhető és visszakövethető** legyen, ne kézi adatbázis-babrálás.

## Alapszabály: mindig ebben a sorrendben

1. **Döntés** – mit és miért (`docs/dontesek.md`, ha a mező jelentése vagy a szabály változik).
2. **Dokumentáció** – `docs/adatbazis.md`: táblázat + DDL + „Változások” sor.
3. **Migráció** – **új** migrációs fájl (`pnpm db:generate`), a régit soha nem írjuk át.
4. **Kód** – a négy hely, ahol a mező megjelenik (lásd a receptet).
5. **Teszt** – a szolgáltatás tesztje az új viselkedésre, majd `lint` / `typecheck` / `test` / `build`.

> Ha bármelyik lépés kimarad, a rendszer „csendben” inkonzisztens lesz: a felület olyat ír, amit az
> adatbázis nem fogad el, vagy az adatbázisban olyan mező lesz, amit senki nem lát.

## Hol van egy mező „négy helye”?

Egy adatmező a kódban **négy** helyen jelenik meg. Ha bármelyiket kihagyod, hiba lesz:

| Hol | Fájl | Mit csinál |
| --- | --- | --- |
| 1. Adatbázis | `docs/adatbazis.md` → novembertől `src/server/db/schema.ts` (Drizzle) | a valódi tárolás típusa és megkötése |
| 2. Típus | `src/lib/types.ts` | TypeScript típus (`size: string \| null`) |
| 3. Ellenőrzés | `src/server/services/*.schema.ts` (Zod) | mit fogad el a rendszer a felülettől |
| 4. Megjelenítés | `src/app/**` (űrlap) és `src/components/ruhak/garment-table.tsx` (lista) | hol látszik és szerkeszthető |

A keresés is számít: ha az új mezőre keresni kell, vedd fel a `src/lib/query.ts` keresőlistájába
(`filterGarments` `haystack`).

## Receptek

### A) Oszlop típusának módosítása (példa: érték → pénz két tizedessel)

**Eset:** eddig `value_huf integer` (egész forint), most `numeric(12,2)` kell (euró, fillér).

1. `docs/adatbazis.md`: a `garments.value_huf` sor típusa `numeric(12,2)`, és új sor a „Változások” táblába.
2. Új migráció: `pnpm db:generate` → a generált SQL-ben típusváltás (`alter table ... alter column ... type numeric(12,2) using value_huf::numeric`).
3. `src/lib/types.ts`: `value: number | null` marad (a JS szám), de a megjelenítés/formázás változik.
4. `src/lib/format.ts`: a `formatCurrency` már `Intl`-t használ – pénznem-váltásnál itt kell átírni (`HUF` → `EUR`, `maximumFractionDigits: 2`).
5. `src/server/services/garment.schema.ts`: az érték ellenőrzése (`min(0)`, felső korlát, tizedesek engedélyezése).
6. Űrlap: `step={0.01}` a `ruhak/uj` és `ruhak/[kod]/szerkesztes` oldalon.
7. Teszt: `garments.test.ts` – negatív érték elutasítása, tört érték elfogadása.

> **Miért nem elég az SQL?** Mert a felület továbbra is egész számot küldene, és a lista „kerekítve” írná ki.
> A négy hely együtt ad működő rendszert.

### B) Új oszlop felvétele (példa: színkód)

1. `docs/adatbazis.md`: új sor a `garments` táblában (`color_hex varchar(7)` – `#RRGGBB`), CHECK: `color_hex ~ '^#[0-9A-Fa-f]{6}$'`.
2. Migráció: `alter table garments add column color_hex varchar(7);` + a CHECK megkötés.
3. `src/lib/types.ts`: `colorHex: string | null`.
4. Zod séma: `colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable()`.
5. Űrlap + lista + adatlap: új mező megjelenítése.
6. Teszt: érvénytelen színkód elutasítása.

**Régi sorok:** az új oszlop `NULL` lesz – ezért vagy legyen nullable, vagy adj `default` értéket a migrációban.
Ha kötelező mezőt vezetsz be, előbb töltsd fel a meglévő sorokat (`update ... set ... where ... is null`),
és **csak utána** állítsd `NOT NULL`-ra.

### C) Oszlop törlése

1. Először **kód**: távolítsd el a típust, a Zod mezőt, az űrlapot és a listaoszlopot (különben a build elhasal).
2. Aztán migráció: `alter table garments drop column ...;`
3. `docs/adatbazis.md` frissítése + „Változások” sor.

> Adatvesztés: a törölt oszlop értékei eltűnnek. Ha később kellhet, előbb készíts mentést
> (`pg_dump`), vagy `is_active`-szel rejtsd el a felületről.

### D) Új tábla (példa: kiegészítők)

1. `docs/adatbazis.md`: táblázat, kapcsolat a Mermaid-ábrában, indexek, DDL.
2. Migráció: `create table accessories (...)`.
3. `src/lib/types.ts` + új szolgáltatás `src/server/services/accessories.ts` (jogosultság + naplózás!).
4. Képernyő: `src/app/(app)/kiegészítők/page.tsx` + menüpont a `src/lib/nav.ts`-ben.
5. Teszt: legalább a létrehozás és a jogosultság.

### E) Kötelező → nem kötelező (ez történt most a `size`, `color`, `value` mezőkkel)

1. Adatbázis: `alter table garments alter column size drop not null;`
2. Típus: `size: string | null`.
3. Zod: `.nullable()` (és az űrlap üres mezőjét `null`-ra kell alakítani – ezt a `garment.actions.ts` `text()`/`number()` segédfüggvénye teszi).
4. Megjelenítés: `garment.size ?? "–"` (ne írjon „null”-t a felületre).
5. Teszt: „a nem kötelező mezők üresen is maradhatnak”.

## Migrációs munkafolyamat

```bash
pnpm db:generate   # új SQL fájl a sémaváltozásból (sosem írja felül a régit)
pnpm db:migrate    # lefuttatja a még nem alkalmazott migrációkat
pnpm db:reset      # lokális adatbázis újraépítése (csak fejlesztésnél!)
pnpm db:seed       # mintaadatok betöltése
```

**Szabályok:**

- **Lefutott migrációt nem írunk át.** Ha hibás, új migráció javítja.
- Minden migráció **önmagában is működjön** (ne függjön a fejlesztő gépének állapotától).
- Éles adaton előbb **mentés**: `pg_dump "$DATABASE_URL" > backup-$(date +%F).sql`.
- Visszafelé út: állítsd vissza a mentést, vagy írj egy „down” migrációt – a Drizzle alapból csak felfelé migrál.

## Adatok ürítése és visszaállítása

**Október (helyi JSON-tár):**

| Művelet | Hol | Mit tesz |
| --- | --- | --- |
| Mintaadatok visszaállítása | `/beallitasok/adatbazis` → „Mintaadatok visszaállítása” | mindent töröl, a gyári 180 ruha / 28 tag visszatöltődik |
| Minden adat törlése | `/beallitasok/adatbazis` → „Minden adat törlése” | üres tár (típusokat, tájegységeket újra fel kell venni) |
| Parancssorból | `pnpm data:reset` | a `.data/store.json` törlése (következő indításnál újratölt) |

**Novembertől (PostgreSQL):** ugyanez a két gomb, de `truncate` + seed. Parancssorból: `pnpm db:reset && pnpm db:seed`.

> **Figyelem:** a törlés **nem visszavonható**, és a naplót is törli. A felület ezért kéri a megerősítést
> (külön kattintás), és a művelet maga is bekerül a naplóba (az új tár első bejegyzéseként).

## Ki csinálhatja?

| Művelet | Jogosultság | Ki |
| --- | --- | --- |
| Adatbázis létrehozása, migrálása | üzemeltető (te) | a fejlesztő/üzemeltető a szerveren |
| Adatok ürítése / visszaállítása | `database:manage` | **csak adminisztrátor** |
| Mezők testreszabása (címke, látható, kötelező, sorrend) | `settings:write` | **csak adminisztrátor** |
| Séma módosítása (kód + migráció) | fejlesztő | soha nem a felületről |

A `database:manage` a `src/lib/permissions.ts` mátrixában van; a szerver minden kattintásnál ellenőrzi,
a menü pedig elrejti a többiek elől.

## Testreszabás a felületen (október)

Az adminisztrátor a **`/beallitasok/testreszabes`** oldalon állítja be a ruha mezőit:

| Mit lehet | Hol | Hatás |
| --- | --- | --- |
| **Címke átnevezése** | „Megjelenő címke” mező | az űrlapon, az adatlapon és a naplóban ez a szöveg látszik |
| **Látható / rejtett** | jelölőnégyzet | rejtett mező nem jelenik meg az űrlapon és az adatlapon, az értékét nem is tárolja |
| **Kötelező / nem kötelező** | jelölőnégyzet | az űrlap `required` attribútumot kap **és** a szerver elutasítja a hiányos mentést (`fieldRequired`) |
| **Sorrend** | szám | az űrlap ebben a sorrendben épül fel |

A beállítás az adattárban él (`field_settings`), ezért azonnal érvényes, és a **szerver is ellenőrzi** –
a „kötelező” nem csak egy csillag a felületen. Rejtett mező nem lehet kötelező (a rendszer visszaállítja).

**Amit a felület NEM tud (és miért):** új **oszlop** felvétele vagy egy mező **típusának** megváltoztatása.
Az adatbázis-séma módosítása migrációt igényel, azt nem lehet kattintásra végezni – de a menete lentebb
receptekben szerepel, hogy másfél óra alatt meglegyen.

## Ellenőrzőlista séma-módosítás után

- [ ] `docs/adatbazis.md` friss: táblázat, DDL, „Változások” sor.
- [ ] Új migrációs fájl (a régi érintetlen).
- [ ] `src/lib/types.ts` és a Zod séma egyezik az adatbázissal (nullable, hossz, korlátok).
- [ ] Űrlap és lista kezeli az üres értéket (`–`, ne „null”).
- [ ] Keresés: az új mező benne van a `query.ts` keresőlistájában (ha kereshető).
- [ ] Teszt az új viselkedésre (érvényes + érvénytelen eset).
- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm build` zöld.
- [ ] Mobilon is megnézve (a hosszabb űrlap és a szélesebb táblázat se törjön el).
- [ ] Commit üzenet: `feat(db): <mit változott>` + `AI-Assisted` sor, ha AI segített.

## Gyakori hibák

| Hiba | Tünet | Megoldás |
| --- | --- | --- |
| A Zod séma kimaradt | a mentés „némán” nem történik meg, vagy 500 | vedd fel a mezőt a `*.schema.ts`-be |
| Nem kezelted a `null`-t | a felületen „null” vagy üres cella | `?? "–"` a megjelenítésnél |
| Régi sorok kötelező mezővel | a migráció elhasal (`null value in column ...`) | előbb töltsd fel a sorokat, aztán `NOT NULL` |
| Átírtad a lefutott migrációt | a gépek eltérő sémával futnak | új migráció a javításra |
| Keresés nem találja az új mezőt | a lista nem ad találatot | `query.ts` → `haystack` bővítése |
| A törölt oszlopra hivatkozik a kód | build-hiba | előbb kód, aztán migráció |

## Kapcsolódó dokumentumok

- `docs/adatbazis.md` – a séma és a DDL (ez az igazságforrás).
- `docs/terv.md` – képernyők, szerepkörök, URL-ek.
- `docs/dontesek.md` – miért így (D-0001 stack, D-0006 JSON-tár → adatbázis).
- `AGENTS.md` – a rétegek és a kész-definíció (mit kell teljesíteni egy változtatásnál).

