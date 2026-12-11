# Ruhaleltár és kölcsönzéskezelő (szakdolgozat)

Néptáncegyesületi ruhakészlet nyilvántartása, kiadása–visszavétele és teljes műveleti naplózása.

**Fejlesztő:** Valjer Dániel · **Konzulens:** Dr. Jánki Zoltán Richárd · **Időszak:** 2026. október – 2027. május
**Állapot:** októberi és novemberi funkciók **készen** (helyi JSON-tárral); a PostgreSQL + Supabase Auth bekötése a következő lépés.

## Hol mi van?

| Kérdés | Dokumentum |
| --- | --- |
| Indítás, ami most működik, bekötés | ez a fájl |
| Munkaszabályok, rétegek, tiltólista | `AGENTS.md` |
| Hol van mi a kódban? | `src/README.md` |
| Képernyők, szerepkörök, URL-ek | `docs/terv.md` |
| Adatbázis-séma és DDL | `docs/adatbazis.md` |
| Mezők és oszlopok testreszabása | `docs/testreszabhatosag.md` |
| Design tokenek és elrendezés | `docs/design.md` |
| Technológiai döntések | `docs/dontesek.md` |
| AI-napló | `docs/ai-log.md` |
| Hivatalos tématerv | `docs/tematerv.md` |

## Indítás

```bash
pnpm install       # egyszer, a csomagokhoz
pnpm dev           # fejlesztői szerver → http://localhost:3000
pnpm typecheck     # TypeScript ellenőrzés
pnpm lint          # ESLint
pnpm test          # 71 egység- és szolgáltatásteszt
pnpm data:reset    # helyi adatok visszaállítása a gyári mintákra
pnpm build         # éles build
```

**Mi kell a gépre most?** Csak **Node.js 24 LTS** és **`pnpm`**. Adatbázis nélkül is indul: az adatok a `.data/store.json` fájlba mentődnek.

## Mi működik most?

- **Belépés** (`/bejelentkezes`): névvel és szerepkörrel (`adminisztrátor`, `leltáros`, `tag`) – a szerepkör védi a műveleteket a szerveren is.
- **Ruhák** (`/ruhak`, `/ruhak/uj`, `/ruhak/[kod]`): élő keresés (Enter nélkül), gyors raktár/kiadva váltó, szűrők, rendezés, lapozás; új ruha (kézi vagy automatikus azonosítóval), szerkesztés, törlés.
- **Kiadás és visszavétel** (`/kiadas`): egyszerre több ruha kiadása egy tagnak (határozatlan vagy konkrét határidővel); visszavétel állapot-, kimenetel- (raktár / javítás / elveszett) és sérülésrögzítéssel.
- **Tagok** (`/tagok`): lista élő kereséssel, új tag, szerkesztés, deaktiválás, a tagnál lévő ruhák.
- **Napló** (`/naplo`): minden írási művelet (ki, mikor, mit, előtte → utána), kereshető és műveletre szűrhető.
- **Lejárt állapot számítva:** a „Lejárt” jelzést a rendszer a határidőből számolja (nem tárolt mező), ezért a lista, az összesítő és a szűrő mindig a valós állapotot mutatja.
- **Admin beállítások** (`/beallitasok/*`): ruhatípusok és tájegységek (többes törléssel), mezők testreszabása (`/beallitasok/testreszabes`), adatbázis-karbantartás (`/beallitasok/adatbazis`).

## Mit kell manuálisan bekötni? (amikor PostgreSQL-re váltunk)

**Most semmit** – a `pnpm dev` adatbázis, kulcs és internet nélkül fut, az adatok a `.data/store.json`-ba mennek.

A következő szakaszban ezeket kell **neked** megcsinálnod (a kódot én készítem el hozzá):

1. **Supabase projekt létrehozása** – `supabase.com` → *New project* (ingyenes csomag elég). Jegyezd fel a projekt jelszavát.
2. **Kulcsok kimásolása** – a projektben: *Project Settings → API* és *→ Database*.
3. **`.env.local` létrehozása** a projekt mappájában:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   majd írd be a négy értéket:

   | Változó | Hol találod | Mire kell |
   | --- | --- | --- |
   | `DATABASE_URL` | *Database → Connection string → URI* | ezen megy minden adat (Drizzle) |
   | `NEXT_PUBLIC_SUPABASE_URL` | *API → Project URL* | bejelentkezés (böngészőből is látszik) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | *API → anon public* | bejelentkezés (böngészőből is látszik) |
   | `SUPABASE_SERVICE_ROLE_KEY` | *API → service_role* | szerveroldali műveletek – **soha nem `NEXT_PUBLIC_`** |

4. **Táblák létrehozása** – a `docs/adatbazis.md` végén lévő SQL-t futtasd le a Supabase *SQL Editor*-ban (egyszeri, másolható blokk).
5. **Ellenőrzés** – `pnpm dev`, majd írd be: „kész”. Onnantól a `store.ts` és a `session.ts` belsejét cserélem, a felület nem változik.

> A `.env.local` **nincs** verziókövetésben, és a kulcs soha nem kerül commitba. Ha valamelyik kulcs kikerül, a Supabase-ben egy kattintással újragenerálható.

