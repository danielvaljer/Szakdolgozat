# Design rendszer

> **Alapelv: a felület eszköz, nem dekoráció.** Meleg, katalógus-jellegű megjelenés: szögletes sarkok (2–3 px), határozott vonalak, egyetlen akcentusszín (mahagóni), rendszerbetűk és nulla külső letöltés.

## Alapelvek

- **Egy igazságforrás:** minden szín, sugár és árnyék a `src/app/globals.css` fájlban van (`:root` + `.dark` + `@theme inline`). A komponensekben nincs `dark:` feltétel és nincs tetszőleges pixelérték (`mt-[13px]` tilos).
- **Szögletes forma:** 2–3 px-es sarkok, bal oldali `accent` jelölőcsík az aktív menüponton, felső `accent` csík az összesítő kártyákon, nincs háttérminta/gradiens.
- **Csak a kivételek kapnak színt:** „Kiadható” = semleges jelvény. Színes jelvény csak figyelemfelhívásra: kiadva (`info`), lejárt (`warning`), elveszett (`danger`), új (`success`).
- **Rendszerbetűk:** nincs webfont, nulla hálózati kérés, tökéletes magyar `ő`/`ű`.
- **Egy fájl = egy fogalom:** `ui/badge.tsx` (minden jelvény), `ui/form.tsx` (űrlapelemek), `ruhak/garment-filters.tsx` (szűrők), `ruhak/garment-table.tsx` (lista + lapozás).

## Állapotok

| Állapot | Jelvény | Szín |
| --- | --- | --- |
| Kiadható | „Kiadható” | semleges |
| Kiadva | „Kiadva · Név” | `info` |
| Lejárt | „Kiadva · X napja lejárt” | `warning` (csak kitöltött határidőnél) |
| Javításra vár | „Javításra vár” | semleges, szaggatott keret |
| Elveszett | „Elveszett” | `danger` |

## Elrendezés és akadálymentesség

- **Asztal (≥ 1024 px):** 240 px oldalsáv + 56 px fejléc + max. 1200 px tartalom, táblázat.
- **Mobil (< 1024 px):** alsó navigáció (5 hely, középen szögletes „Új ruha”) + sűrű két soros lista; 44 px-es érintési méretek, min. 16 px-es űrlapmezők, oldalirányú túlcsordulás tiltva (`overflow-x-clip`).
- **Akadálymentesség:** AA kontraszt, látható címkék, az állapot mindig szöveges jelvény, `outline: none` tilos.
