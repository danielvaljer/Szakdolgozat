# Testreszabhatósági útmutató

> Hogyan lehet a rendszert más területre szabni (felületen és sémában), vagy adatokat üríteni/visszaállítani.

## 1. Testreszabás a felületen (admin: `/beallitasok/testreszabes`)

Az adminisztrátor kódírás nélkül módosíthatja a ruha mezőit: **címke**, **látható/rejtett**, **kötelező**, **sorrend**.
A szabály a szerveren is érvényesül (`src/server/services/garments.ts`). Rejtett mező nem lehet kötelező.

## 2. Séma módosítása (új mező vagy oszloptípus-váltás)

Ha új oszlop kell vagy típust váltasz (pl. forint `integer` → euró `numeric(12,2)`), négy helyet kell frissíteni:

1. **Adatbázis:** `docs/adatbazis.md` (és novembertől `src/server/db/schema.ts` + `pnpm db:generate`). *Lefutott migrációt soha nem írunk át.*
2. **Típus:** `src/lib/types.ts` (ha nem kötelező, legyen `| null`).
3. **Validáció:** `src/server/services/*.schema.ts` (Zod).
4. **Felület és keresés:** az űrlap/lista (`src/components/ruhak/`) és a `src/lib/query.ts` (`filterGarments`), ha kereshető.

**Null értékek kezelése:** üres mező az adatbázisban `null` legyen, a felületen `?? "–"` formában jelenjen meg.

## 3. Adatok ürítése és visszaállítása

- **Felületen** (`/beallitasok/adatbazis`, csak `database:manage` joggal – adminisztrátor): *Mintaadatok visszaállítása* vagy *Minden adat törlése*.
- **Parancssorból:** `pnpm data:reset` törli a helyi JSON-tárat (`.data/store.json`), így a következő indításkor újragenerálódik.

## Ellenőrzőlista séma-változásnál

- [ ] `docs/adatbazis.md` és új migráció kész.
- [ ] Típus, Zod séma és felület szinkronban.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` zöld.
- [ ] Mobilon ellenőrizve.
