# Ruhaleltár és kölcsönzéskezelő (szakdolgozat)

Néptáncegyesületi ruhakészlet nyilvántartása és kölcsönzése: ruhák, tagok, kiadás–visszavétel, teljes műveleti naplózás, szerepkörök, később gépi tanulás alapú képosztályozás.

**Fejlesztő:** Valjer Dániel · **Konzulens:** Dr. Jánki Zoltán Richárd · **Időszak:** 2026. október – 2027. május
**Állapot:** működő felület-váz (mintaadatokkal) – az adatbázis réteg következik

## Hol mi van – egy tény, egy helyen

| Az egyetlen kérdés | Dokumentum |
| --- | --- |
| Mi ez, hogyan indul, hol mi van? | ez a fájl |
| Hogyan dolgozunk, mi tilos, mikor kész egy feladat? | `AGENTS.md` |
| **Hol van mi a kódban?** (hova nyúlj, ha…) | `src/README.md` |
| **Mit** építünk? (követelmények, képernyők, szerepkörök) | `docs/terv.md` |
| **Milyen az adatbázis?** (táblák, típusok, DDL) | `docs/adatbazis.md` |
| **Hogyan módosítsak egy mezőt/típust?** | `docs/testreszabhatosag.md` |
| **Hogyan** néz ki? (design rendszer) | `docs/design.md` |
| **Miért** így? (döntések indoklással) | `docs/dontesek.md` |
| **Hogyan** készült? (AI napló) | `docs/ai-log.md` |
| A hivatalos ütemterv és funkciólista | `docs/tematerv.md` |

Ha egy tény két helyen is szerepel, az **hiba**: az egyik helyen hivatkozás lesz belőle.

## Indítás

**A leggyorsabb út:** `pnpm dev` → <http://localhost:3000> (ha a függőségek már telepítve vannak).

```bash
pnpm install               # függőségek
pnpm dev                   # fejlesztői szerver → http://localhost:3000
pnpm typecheck             # TypeScript ellenőrzés
pnpm lint                  # ESLint
pnpm test                  # egység- és szolgáltatástesztek (Vitest)
pnpm data:reset            # a helyi adatok visszaállítása a mintaadatokra
pnpm build && pnpm start   # éles build
```

**Előkészület a gépen:** Node.js 24 LTS · `pnpm` · Git. **Adatbázis egyelőre nem kell** – októberben a felület mögött egy helyi JSON-tár áll (`.data/store.json`), ami a mintaadatokból épül fel.

**Ami most működik (október):**

- **Belépés** névvel és szerepkörrel (adminisztrátor / leltáros / tag) – a szerepkör szabja meg, mit lát és mit tehet. *A jelszavas azonosítás novemberben jön.*
- **Élő keresés:** gépelés közben keres (250 ms szünet után), Enter nélkül – a ruháknál, a tagoknál és a naplóban.
- **Ruhák:** lista kereséssel, szűrőkkel, rendezéssel, lapozással; **új ruha felvétele** (automatikus **vagy kézzel írt** azonosító), **szerkesztés**, **törlés** (csak adminisztrátor, és csak ha nincs kiadva); adatlap előzményekkel.
- **Nem kötelező mezők:** a **méret**, a **szín** és az **érték** üresen is maradhat; helyettük a **rövid jellemző** (`label`, pl. „piros hímzés”) a lényeg – ez kereshető és a listában is látszik.
- **Tagok:** lista, felvétel, szerkesztés, deaktiválás; a tagnál lévő ruhák.
- **Törzsadatok:** ruhatípusok és tájegységek felvétele, átnevezése, és **több kijelölt elem törlése egyszerre** (csak ha egyetlen ruha sem használja).
- **Napló:** minden írási művelet (ki, mikor, mit, mitől meddig) – kereshető.
- **Adatbázis oldal** (`/beallitasok/adatbazis`, csak admin): darabszámok, mintaadatok visszaállítása, minden adat törlése.
- **Testreszabás** (`/beallitasok/testreszabes`, csak admin): a ruha mezőihez saját **címke**, **látható**/**rejtett**, **kötelező**/**nem kötelező** és **sorrend** – a beállítás azonnal érvényes, és a szerver is ellenőrzi.
- Világos és sötét mód, mobil alsó navigáció, 44 px-es érintési méretek.

Minden mentés **valódi**: a `.data/store.json` fájlba kerül, és újraindítás után is megmarad.

## Bemutatási menet (konzultációra)

1. **`/bejelentkezes`** – lépj be *Adminisztrátor* néven. (Utána lépj ki, és próbáld *Tag*-ként: eltűnik a szerkesztés, a törzsadatok és a napló.)
2. **`/ruhak`** – keresés (próbáld: `melleny` – ékezet nélkül is talál), gyors szűrő `Mind / Raktárban / Kiadva` darabszámmal, részletes szűrők, rendezés, lapozás. Figyeld meg: **minden szűrő az URL-ben van**, ezért a link megosztható.
3. **`/ruhak/uj`** – vegyél fel egy ruhát: az azonosítót a rendszer adja (pl. `ING-0181`). Mentés után rögtön az adatlapján vagy.
4. **`/ruhak/<új kód>/szerkesztes`** – módosíts egy adatot, majd nézd meg a **`/naplo`** oldalon: ott van, ki, mikor, mit változtatott.
5. **`/tagok`** – új tag felvétele, majd a tag adatlapján a deaktiválás.
6. **`/beallitasok/ruhatipusok`** – új típus felvétele (pl. `KAL` – Kalap): ezután azonnal választható a ruha felvételénél.
7. **Kicsinyítsd az ablakot** – mobil alsó navigáció, középen „Új ruha”; **sötét mód** a fejléc jobb szélén.


## Mit kell majd bekötni (november) – és hova

**Ma semmit.** A projekt kulcs és adatbázis nélkül indul (`pnpm dev`). A bekötés a novemberi lépés, ez a lista akkor lesz esedékes:

| Mit | Hol kell megadni | Mire kell |
| --- | --- | --- |
| Supabase projekt (felhő) **vagy** lokális (`supabase start`) | supabase.com → New project | adatbázis + fájltár + bejelentkezés |
| `DATABASE_URL` | `.env.local` (a `.env.example` alapján) | Drizzle migrációk és lekérdezések (`src/server/db/`) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `.env.local` | böngészős Supabase kliens (Auth) |
| `SUPABASE_SERVICE_ROLE_KEY` | `.env.local` – **soha nem `NEXT_PUBLIC_`** | szerveroldali műveletek (feltöltés, admin) |
| `ML_SERVICE_URL` | `.env.local` | a decemberi Python szolgáltatás |

Lépések sorrendje (november):

1. **`.env.local` létrehozása**: `Copy-Item .env.example .env.local`, majd a valódi értékek beírása. Ez a fájl **nincs** a verziókövetésben.
2. **Séma**: a `docs/terv.md` adatmodellje alapján Drizzle séma (`src/server/db/schema.ts`), majd `pnpm db:generate` → `pnpm db:migrate`.
3. **`src/server/db/store.ts` cseréje**: ugyanazok a függvénynevek, de adatbázis-lekérdezésekkel. A szolgáltatások (`src/server/services/`) **nem változnak**.
4. **`src/server/auth/session.ts` belsejének cseréje** Supabase Auth-ra – a `getActor()` marad, ezért a képernyők nem változnak.
5. **`.data/` mappa törlése**, a `mock-data.ts` átalakítása seed-szkriptté (`pnpm db:seed`).

A részletes indoklás és a kilépési út: `docs/dontesek.md` **D-0006**.


Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 + shadcn/ui · PostgreSQL (Supabase) + Drizzle ORM · Supabase Auth + Storage · Vitest · 2026. decembertől Python + FastAPI modellszolgáltatás.

Az indoklás és a teljes függőség-tiltólista: `docs/dontesek.md` (D-0001).

## Konzulensi bemutatóhoz

A design mérföldkő anyaga két dokumentum: `docs/terv.md` (képernyők, navigáció, adatmodell) és `docs/design.md` (design rendszer).