# Terv

> **Mit építünk?** A rendszer útvonalai, szerepkörei és a kiadás–visszavétel folyamata.
> A részletes adatbázis-séma a `docs/adatbazis.md`-ben van.

**Állapot:**
- **Október (kész):** adatmodell, egyedi azonosítók, belépés + szerepkörök, ruhák és tagok kezelése, törzsadatok, testreszabás, tesztek.
- **November (kész, JSON-tárral):** kiadás és visszavétel (`/kiadas`), teljes napló szűréssel (`/naplo`). Következik: PostgreSQL + Supabase Auth bekötése.
- **December:** gyors fotófeltöltés (böngészőben automatikus átméretezés max. 1600 px WebP-re, több kép egyszerre / mobilkamera közvetlenül, majd háttérben gépi tanulás típusjavaslat megerősítéssel).

## Két alapelv

1. **Törlés helyett állapot / deaktiválás:** a tagoknál `active = false`, hogy a korábbi kölcsönzések és a napló ne szakadjanak meg.
2. **A védelem a szerveren van:** a menü csak elrejti a tiltott pontokat; minden szolgáltatás első sora `requirePermission(actor, action)`.

## Szerepkörök

| Képernyő / művelet | Adminisztrátor | Leltáros | Tag |
| --- | --- | --- | --- |
| Áttekintés (`/attekintes`) | ✔ | ✔ | ✔ |
| Ruhák listája, adatlap (`/ruhak`) | ✔ | ✔ | ✔ (csak olvasás) |
| Ruha felvétele, módosítása | ✔ | ✔ | – |
| Ruha törlése | ✔ | – | – |
| Kiadás / visszavétel (`/kiadas`) | ✔ | ✔ | – |
| Tagok kezelése (`/tagok`) | ✔ | ✔ | – |
| Napló (`/naplo`) | ✔ | ✔ | – |
| Törzsadatok, testreszabás, adatbázis (`/beallitasok/*`) | ✔ | – | – |

## Kiadás és visszavétel – állapotgép

```
available ──kiadás──▶ loaned ──visszavétel (raktárba)──▶ available
                        │
                        ├── visszavétel (javításra) ──▶ repair
                        └── nem kerül elő ──────────▶ lost
```

- Egy ruhán egyszerre egy nyitott kölcsönzés lehet (`loans.returnedAt === null`).
- A határidő nem kötelező (határozatlan idejű kiadás megengedett). A „lejárt” nem tárolt állapot, hanem a dátumból számolódik.
- Minden kiadás és visszavétel naplózódik (`loan`, `return` művelettel, állapotváltozással és sérülésmegjegyzéssel).

## URL-ek és képernyők

| Útvonal | Cél |
| --- | --- |
| `/bejelentkezes` | név + szerepkör (novemberben jelszavas Auth váltja) |
| `/attekintes` | összesítő számok, esedékes kölcsönzések, gyors gombok |
| `/ruhak` | lista élő kereséssel, gyors raktár/kiadva váltóval, szűrőkkel, lapozással |
| `/ruhak/uj` | új ruha (kézi vagy automatikus `TÍPUS-SORSZÁM` kód, testreszabható mezők) |
| `/ruhak/[kod]` | ruha adatlap, kölcsönzési előzmények, gyors kiadás/visszavétel link |
| `/ruhak/[kod]/szerkesztes` | szerkesztés és törlés (ha nincs kiadva) |
| `/kiadas` | két fül: **Kiadás** (több ruha egy tagnak) és **Visszavétel** (állapot, kimenetel, megjegyzés) |
| `/tagok`, `/tagok/uj`, `/tagok/[id]` | taglista, felvétel, szerkesztés, deaktiválás, nála lévő ruhák |
| `/naplo` | minden írási művelet: szabad szöveg + művelettípus + `?targy=` szűrés |
| `/beallitasok/ruhatipusok`, `/beallitasok/tajegysegek` | létrehozás, átnevezés, többes törlés (ha nincs használatban) |
| `/beallitasok/testreszabes` | ruha-mezők címkéje, láthatósága, kötelezősége, sorrendje |
| `/beallitasok/adatbazis` | darabszámok, mintaadat visszaállítása, kiürítés |

**URL-szabály:** a szűrők az URL-ben élnek (`?q=`, `?keszlet=`, `?tipus=`, `?tajegyseg=`, `?meret=`, `?allapot=`, `?statusz=`, `?oldal=`, `?sor=`, `?rendez=`, `?irany=`), így minden nézet megosztható és könyvelhető.

## Egyedi azonosítók

- Belső kulcs: `uuid` (adatbázisban). Emberi kód: `TÍPUS-SORSZÁM` (`ING-0042`), `src/lib/code.ts`.
- Felvitelkor a kód megadható kézzel (formátum + típus-egyezés + egyediség ellenőrzött), vagy üresen hagyva a rendszer adja a következő szabad sorszámot.
