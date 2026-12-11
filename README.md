# Ruhaleltár és kölcsönzéskezelő (szakdolgozat)

Néptáncegyesületi ruhakészlet nyilvántartása, kiadása–visszavétele és teljes műveleti naplózása.

**Fejlesztő:** Valjer Dániel · **Konzulens:** Dr. Jánki Zoltán Richárd · **Időszak:** 2026. október – 2027. május
**Állapot:** októberi és novemberi funkciók működnek (helyi JSON-tárral); a PostgreSQL bekötése következik.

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
- **Admin beállítások** (`/beallitasok/*`): ruhatípusok és tájegységek (többes törléssel), mezők testreszabása (`/beallitasok/testreszabes`), adatbázis-karbantartás (`/beallitasok/adatbazis`).

## Mit kell bekötni kézzel (amikor az adatbázisra váltunk)?

1. Hozz létre egy Supabase projektet (`supabase.com` → New project) **vagy** indítsd el lokálisan (`supabase start` Dockerrel).
2. Másold le a mintafájlt: `Copy-Item .env.example .env.local`, és írd be a kulcsokat (`DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
3. A további lépések (Drizzle séma, `store.ts` és `session.ts` cseréje): `docs/dontesek.md` **D-0006**.
