> **Hogyan készült a rendszer?** Ez a napló az AI-asszisztált munka bizonyítéka, és a szakdolgozat „AI-asszisztált fejlesztés” szakaszának forrása. Nem az a lényeg, hogy szép legyen, hanem hogy **ellenőrizhető** legyen.

**Új bejegyzés** mindig a fájl végére kerül, `# DÁTUM – téma` címmel, az alábbi pontokkal:

- **Menet:** eszköz/modell · feladat típusa (kód / terv / dokumentáció / hibakeresés) · érintett fájlok
- **Cél:** mit akartam elérni (a tématerv melyik hónapja)
- **Hogyan:** hány kör, milyen kontextust adtam, melyik prompt működött
- **AI szerepe:** mit adott, melyik fájl melyik része származik tőle
- **Mit módosítottam vagy vetettem el – és miért:** javítások, elutasított javaslatok, téves állítások
- **Hogyan ellenőriztem:** futtatás, teszt, élő forrás, kézi próba. („Átnéztem és jónak tűnik” **tilos**.)
- **Emberi döntések:** amit én döntöttem el, nem az AI
- **Tanulság:** mi lesz legközelebb is jó, és mi nem
- **Következő lépések:** konkrét, ellenőrizhető feladatok

*A 2026-10-14-i bejegyzések fájlnevei a dokumentum-konszolidáció előtti állapotot tükrözik (akkor még külön ADR- és naplófájlok voltak).*

---


# 2026-10-14 – Projektindítás: stack- és függőségkeret-döntés

## 0. Fejléc

| Mező | Érték |
| --- | --- |
| Dátum | 2026-10-14 |
| Eszköz / modell | Cline (VS Code) + Claude, webes ellenőrzéssel (npm registry, nodejs.org, supabase.com) |
| Feladat típusa | terv / dokumentáció |
| Kapcsolódó fájlok | `docs/adr/0000-sablon.md`, `docs/adr/0001-technologia-es-fuggosegkeret.md`, `docs/README.md`, `docs/definition-of-done.md`, `docs/ai-log/0000-sablon.md`, `AGENTS.md` |
| Becsült idő | ~2 óra (1 konzultációs kör + 1 döntési kör + dokumentálás) |

## 1. Feladat és cél

A tématerv (2026. október – 2027. május) első lépése: **a technológiai döntés meghozatala** úgy, hogy az a következő 8 hónapban ne kelljen újra elővenni. Kiegészítő követelmény a fejlesztő részéről: **ne legyen sok függőség**, mert a projektet hosszú ideig kell karbantartani.

## 2. Hogyan dolgoztam

Egy körben kértem javaslatot: a tématerv fájljának elolvasása után stack-alternatívák, indoklással. A kontextus a tématerv volt (adatmodell, szerepkörök, képfeldolgozás, ezer ruhadarab, reszponzivitás). A javaslat megérkezése után szűkítettem: „A opció, de kevés függőséggel”. Az asszisztens ekkor nem kódot, hanem **döntés-dokumentumot** írt (ADR + házirend), ez volt a tudatos választásom: a döntés legyen megfogható, ne a beszélgetésben maradjon.

## 3. Az AI szerepe

- Összehasonlító táblázat öt stack-alternatíváról (Next.js+Supabase, Laravel+Inertia, ASP.NET Core, Nuxt+Supabase, Next.js+külön NestJS backend) előnyökkel és hátrányokkal.
- Élő verzióellenőrzés (nem emlékezetből): `next@16.4.0`, `react@19.3.0`, `tailwindcss@4.3.3`, `drizzle-orm@0.45.4`, `@supabase/supabase-js@2.117.3`, Node.js **24 LTS** (Krypton), valamint a Supabase Free/Pro csomag korlátai.
- A függőség-keret első vázlata: közvetlen futásidejű lista, fejlesztői lista, elvetett csomagok táblázata, felvételi szabály, karbantartási rutin.
- Az `AGENTS.md`, a `docs/README.md`, a kész-definíció és az AI Log sablon szövege.

## 4. Mit módosítottam vagy vetettem el – és miért

| # | Amit az AI adott | Amit én tettem vele | Miért |
| --- | --- | --- | --- |
| 1 | Verziószámok és csomagkorlátok | Nem hittem el vakon; az asszisztens élő forrásból ellenőrizte (npm registry, nodejs.org, supabase.com/pricing) | Egy 8 hónapos projekt alapja nem épülhet emlékezetből idézett verziókra |
| 2 | „Kis függőséglista” (12 közvetlen csomag) | Elfogadtam, de kértem a **rejtett** költségek kimondását is: a Supabase csomag 3 nem használt alcsomagot hoz, a shadcn komponensek pedig 4–6 Radix primitívet | A keret akkor őszinte, ha a kompromisszum is le van írva |
| 3 | Alapértelmezett javaslatok: `react-hook-form`, `@tanstack/react-query`, `@tanstack/react-table`, `date-fns`, `uuid`, `axios` | **Elutasítva**, helyettük beépített megoldás (szerver akciók + `useActionState`, szerver-komponensek, URL-paraméteres szűrés, `Intl`, `crypto.randomUUID()`, `fetch`) | Ezek a „megszokott” választások, de nem szükségesek – pontosan ezek adják a függőséghalmozást |
| 4 | Saját jelszókezelés mint lehetőség (a Supabase kiváltására) | **Elutasítva**, marad a Supabase Auth | A saját auth heteket vinne el és biztonsági kockázatot hozna; ez a fajta kód nem jó tanulópénz egy szakdolgozatban |
| 5 | Az ADR, a házirend és a kész-definíció szövege | Átolvasás alatt; a döntés elfogadását és a szöveg véglegesítését én végzem | A dokumentum a fejlesztő döntéseit rögzíti, ezért emberi jóváhagyás kell rá |

## 5. Hogyan ellenőriztem

- Élő verzióellenőrzés az npm regiszterből (`registry.npmjs.org/next/latest` és társai) – a válaszban szereplő verziók innen származnak, nem emlékezetből.
- Node.js: a hivatalos kiadási oldal szerint a **24-es ág az LTS** (26-os még „Current”) – ezért lett a célverzió 24 LTS.
- Supabase díjszabás: Free = 500 MB adatbázis, 1 GB fájltár, 5 GB forgalom, 50 000 havi aktív felhasználó, **1 hét inaktivitás után szüneteltetés**; Pro = 25 USD/hó, 8 GB adatbázis, 100 GB fájltár. (A logika: a prototípus befér ingyen, az éles egyesületi használat nem feltétlenül – ezért kell az ADR-be a felülvizsgálati pont.)
- A shadcn/ui telepítési dokumentációja megerősíti a Next.js + Tailwind 4 támogatást.
- Ami **még nincs** ellenőrizve: a tényleges projekt létrehozása és a csomagok telepítése. Ez a következő menet feladata, és csak utána tekinthető a döntés „gyakorlatban is igazoltnak”.

## 6. Emberi döntések ebben a menetben

1. Az összes alternatíva közül a **Next.js + TypeScript + Supabase** irány kiválasztása.
2. A **„kevés függőség”** szempont kiemelése elsődleges követelménnyé – ez nem az AI javaslata volt, hanem a fejlesztőé.
3. Annak eldöntése, hogy a döntés **ADR-be** kerül, és hogy minden új függőséghez ADR kötelező (ez lesz a hosszú távú garancia).
4. Az adatbázis és a fájltár **hordozhatóságának** megkövetelése (saját SQL migrációk, port mögötti fájltár).

## 7. Tanulság és újrahasznosítható prompt

- **Tanulság:** az AI alapértelmezett javaslatai hajlamosak túlfüggősíteni egy projektet (mindenre van egy népszerű csomag). Ha a függőségszám cél, akkor azt **követelményként** kell kimondani, különben a kapott lista „szabványos”, de nem takarékos.
- **Tanulság:** verziót, árat, korlátot élő forrásból kell kérni, nem emlékezetből.
- **Újrahasznosítható prompt:** „Adj 3–5 alternatívát a döntésre, mindegyikhez előnyt és hátrányt. A verziószámokat és a szolgáltatások korlátait **élő forrásból** ellenőrizd, és mondd meg, mit nem tudtál ellenőrizni. A végén egy táblázatban add meg, mit használunk és mit **nem**, indoklással.”

## 8. Következő lépések

- [ ] Az `ADR-0001` és az `AGENTS.md` emberi átolvasása, elfogadása.
- [ ] A projekt vázának létrehozása (Next.js + TypeScript + Tailwind + shadcn), `.env.example`, `README.md`.
- [ ] `docs/requirements.md` (követelmények, user story-k) és `docs/ui/navigation.md` (site map, útvonal-tábla, szerepkör-mátrix) elkészítése.
- [ ] `ADR-0002` (bejelentkezés és szerepkörök) és `ADR-0003` (egyedi azonosítók) megírása.

# 2026-10-14 – Design rendszer és navigáció (natúr, karbantartható)

## 0. Fejléc

| Mező | Érték |
| --- | --- |
| Dátum | 2026-10-14 |
| Eszköz / modell | Cline (VS Code) + Claude |
| Feladat típusa | dokumentáció / terv |
| Kapcsolódó fájlok | `docs/ui/design-system.md`, `docs/ui/navigation.md`, `AGENTS.md` (3. pont kiegészítése) |
| Becsült idő | ~1,5 óra (tervezés + írás + szerkezet-ellenőrzés) |

## 1. Feladat és cél

A „design” mérföldkő első két dokumentumának elkészítése októberre: a **design rendszer** és a **navigáció/képernyőtérkép**. Új, emberi követelmény érkezett a menet közben: *„a design is legyen egyszerűen karbantartható, natúr, de az egyszerűség kedvéért lehetnek modern technológiák.”*

## 2. Hogyan dolgoztam

Egy körben kértem a két dokumentumot, megadott kontextussal (`AGENTS.md` szabályai, `ADR-0001` technológiai kerete, a tématerv funkciólistája). A kérést kiegészítettem: **nem palettát kérek, hanem döntési szabályokat**, mert a színek később úgyis változnak – a szabályok viszont nem.

## 3. Az AI szerepe

- A design tokenek szerkezete (szemantikus nevek, `:root` / `.dark` / `@theme inline` minta Tailwind 4-hez).
- Az alapelvek megfogalmazása, ezen belül a legfontosabb: **csak a kivételek kapnak színt** (a „kiadható” alapállapot semleges jelvény, nem zöld).
- A navigációs váz: oldalsáv csoportosítása, mobil alsó sáv öt hellyel, a „Beolvasás” kiemelt szerepe.
- Az URL-szerződés (szűrők, lapozás, rendezés) és a szerkesztő oldalak `?vissza=` paramétere.
- A karbantartási szabályok és a tiltólista szövege.

## 4. Mit módosítottam vagy vetettem el – és miért

| # | Amit az AI adott | Amit én tettem vele | Miért |
| --- | --- | --- | --- |
| 1 | A dokumentumokat nagy blokkokban, egy menetben szúrta be | **Hiba:** a navigációs tábla utolsó sora és a nyelvi döntés bekezdése a táblázat közepére tördelve, a „Mobil alsó sáv” szakasz után landolt. Kiszúrtam, és javíttattam (a táblázat egyben tartása, a bekezdés a helyére) | Nagy strukturált fájlt nem lehet egyben beszúrni – a beszúrás után a szerkezetet ellenőrizni kell |
| 2 | „Csak a kivételek kapnak színt” – a kiadható ruha semleges jelvényt kap | Elfogadtam. Ez az egyik legerősebb egyszerűsítő döntés: a szín így tényleg információt hordoz, nem díszít | A színes „rendben van” jelvények zaja elnyeli a valódi figyelmeztetéseket |
| 3 | Rendszerbetűk webfont helyett | Elfogadtam | Nulla letöltés, nincs betűtípus-villanás, nincs külső szolgáltatás, és a magyar `ő`/`ű` karakterek is tökéletesek |
| 4 | Hat lépcsős tipográfiai skála, két sugárérték, egyetlen árnyék | Elfogadtam | A szűk választék kényszeríti ki az egységességet; a szerkezetet vonalak adják, nem árnyékok |
| 5 | Az első változatban nem volt szabály a karbantartásra | Kiegészíttettem a 7. ponttal (token-fegyelem, tiltott tetszőleges értékek, komponens csak két helynél, formázás egy helyen) és a 8. tiltólistával | Ez a te kérésed volt: „a design is legyen egyszerűen karbantartható” – szabály nélkül ez csak szándék marad |

## 5. Hogyan ellenőriztem

- Mindkét fájlt visszaolvastam **fájlszerkezet szintjén**: táblázatok épsége, szakaszok sorrendje, szakaszszámok (0–9) folytonossága. A táblázat-tördelés így derült ki.
- Ellenőriztem, hogy a `design-system.md` CSS-mintája a Tailwind 4 tényleges mintáját követi (`:root` / `.dark` / `@theme inline`), mert a tokenek felülírása csak így működik világos/sötét módban.
- **Amit még nem tudtam ellenőrizni:** a tokenek kontrasztarányát (AA) és a tényleges megjelenést – nincs még kód, amit a böngészőben meg lehetne nézni. Ez a scaffold után kötelező lépés, és ha kell, a színértékek hangolása (a nevek nem változnak).

## 6. Emberi döntések ebben a menetben

1. A design követelménye: **natúr, letisztult, könnyen fenntartható** – nem látványos.
2. A **magyar útvonalak** megtartása (`/ruhak`, `/tagok`) az angol fájl- és táblanevek mellett; ezt beírtam az `AGENTS.md`-be is, hogy ne legyen később újra kérdés.
3. A novemberi/decemberi menüpontok a **bemutatón** szerepelnek, de az éles menüben nem lesznek „hamarosan” felirattal – inkább később jelenjenek meg, amikor már működnek.
4. A sötét mód alapértéke a „rendszer” beállítás, nem a világos.

## 7. Tanulság és újrahasznosítható prompt

- **Tanulság:** a nagy dokumentumot szakaszokban kell beszúrni, és **minden beszúrás után vissza kell olvasni a fájlt** – az AI nem érzékeli, hogy egy táblázat közepébe írt.
- **Tanulság:** a „mit **nem** csinálunk” lista értékesebb, mint a részletes stílusleírás. A tiltólista generálja a valódi egységességet.
- **Újrahasznosítható prompt:** „Készíts design rendszert úgy, hogy a **szabályok** a fontosak, ne a színértékek. Adj szín-szemantikát (mit jelöl a szín), tiltólistát és karbantartási szabályokat. A színértékek legyenek szemantikus tokenek egyetlen fájlban, világos és sötét értékkel.”

## 8. Következő lépések

- [ ] `docs/requirements.md` – funkcionális és nem funkcionális követelmények, szerepkörönkénti user story-k prioritással.
- [ ] `docs/data-model.md` – táblák, kapcsolatok, Mermaid ER diagram, indexek, azonosítóképzés.
- [ ] `ADR-0002` – bejelentkezés és szerepkörök; `ADR-0003` – egyedi azonosítók generálása.
- [ ] A kód-váz (Next.js + Tailwind + shadcn): `globals.css` a tokenekkel, `AppShell`, majd a lista- és űrlap-minták mock adattal.
- [ ] A tokenek kontrasztarányának ellenőrzése a böngészőben (AA, világos és sötét mód).

---

# 2026-10-14 – Az első működő váz: navigáció, design tokenek, ruha-lista

## 0. Fejléc

| Mező | Érték |
| --- | --- |
| Dátum | 2026-10-14 |
| Eszköz / modell | Cline (VS Code) + Claude |
| Feladat típusa | kód + dokumentáció |
| Eredmény | 35 új fájl, 15 útvonal, `typecheck` 0 hiba, 15/15 teszt, sikeres build és éles futás |
| Kapcsolódó | `docs/design.md`, `docs/terv.md`, `docs/dontesek.md` (D-0005) |

## 1. Cél

A holnapi konzultációra **működő váz** kellett: alap navigáció, design, és ami a fejlesztőnek elsődleges – a **ruhaállomány listanézet** gyors kereséssel és szűréssel. Az adatbázis réteg szándékosan még nincs bekötve.

## 2. Hogyan dolgoztam

Egy menetben, kicsi lépésekben: fájlcsoportok (konfiguráció → tokenek → tiszta logika → komponensek → oldalak), és **minden szakasz után futott az ellenőrzés** (`typecheck`, `test`, `build`). A döntéseket (lista-nézet elsődlegessége, középső mobil művelet) a fejlesztő adta, a megvalósítást az asszisztens.

## 3. Az AI szerepe

Szinte a teljes kód: projektkonfiguráció, design tokenek (`globals.css`), mintaadat-generátor, keresés/szűrés/rendezés/lapozás tiszta logikája, komponenskészlet, az összes képernyő, valamint az egységtesztek.

## 4. Mit módosítottam, hol tévedett az AI

| # | Mi történt | Hogyan derült ki | Tanulság |
| --- | --- | --- | --- |
| 1 | Hibás import: `@/lib/i18n/ha` (a `hu` helyett) | saját visszaolvasással, nem a typecheckkel | gépi generált fájlt írás után vissza kell olvasni |
| 2 | A keresés nem találta meg a „mellény” szót, mert a típus **nevét** nem tartalmazta a keresett szöveg (csak a kódját) | **az egységteszt bukott meg rajta** | ezért van teszt: valódi felhasználói hibát fogott meg, nem formai hibát |
| 3 | Nem létező szótárkulcs (`t.columns.since`) | a `typecheck` azonnal jelezte | a típusos szótár fordítási időben fogja el az elírást |
| 4 | A szűrősávban felesleges lett volna `onClick → requestSubmit` (dupla beküldés) | még írás előtt elvetve | a natív űrlap önmagában helyesen működik |
| 5 | A pnpm alapértelmezésben blokkolta az `esbuild` build-scriptjét | install hibaüzenet | `pnpm-workspace.yaml`: `allowBuilds: esbuild: true` (ez biztonsági alapértelmezés, nem hiba) |
| 6 | A dokumentum azt írta, hogy a lista mobilon „kártyákká alakul”, és container query-t említett | összevetés a megírt kóddal | a doksi igazítása: a lista sűrű sorokból áll, a váltás törésponttal történik |

## 5. Hogyan ellenőriztem

- `pnpm typecheck` → kilépési kód **0**.
- `pnpm test` → **15/15 zöld** (keresés, szűrés, rendezés, lapozás, URL-építés).
- `pnpm build` → **15 útvonal** hibátlanul lefordult.
- Éles szerver indítása és HTTP-kérések: `/attekintes` (200), `/ruhak` (200), `/ruhak?tipus=MEL&statusz=kiadva`, `/tagok`, `/ruhak/ING-0001`, `/bejelentkezes`, `/naplo` – mind 200; a HTML-ben megjelennek a ruhaadatok (`ING-…`) és a státuszjelvények; a szervert a végén leállítottam.
- **Amit még nem tudtam ellenőrizni:** a tényleges megjelenést böngészőben, a kontrasztarányt (AA) és a mobilos nézetet – ezt a bemutató előtt emberi szemmel kell megnézni, és ha kell, a színértékeket hangolni (a tokenek neve nem változik).

## 6. Emberi döntések

1. **A listanézet az elsődleges** – sok adat, gyors keresés/szűrés, ezért sűrű sorok, nem nagy kártyák.
2. A mobil alsó sáv középső művelete az **Új ruha** (a beolvasás novemberben kerül középre).
3. Az elkészülő képernyők (Kiadás, Napló, Beállítások) **láthatók maradnak a menüben**, rövid magyarázattal – a bemutatón ez mutatja a teljes rendszert.

## 7. Tanulság és újrahasznosítható prompt

- **Tanulság:** az egységteszt akkor válik hasznossá, amikor a *viselkedést* írja le („ékezet nélkül is találjon”), nem a megvalósítást.
- **Tanulság:** a típusos szótár és a `strict` TypeScript a szó szoros értelmében hibát fogott meg írás közben.
- **Újrahasznosítható prompt:** „Írj egy listanézetet úgy, hogy a szűrők az URL-ben élnek, a keresés ékezetfüggetlen, a lapozás és a rendezés is linkről működik, és az egész JavaScript nélkül is használható. A tiszta logikát tedd külön modulba, mert egységtesztelni fogom.”

## 8. Következő lépések

- [ ] ESLint + GitHub Actions CI (a bemutató nem függ tőle, a hosszú távú munka igen).
- [ ] Adatmodell + első migrációk (Drizzle), seed a valódi törzsadatokkal.
- [ ] Bejelentkezés és szerepkörök bekötése (D-0002), majd a jogosultsági modul tesztjei.
- [ ] A tokenek kontrasztjának és a mobilos nézetnek az ellenőrzése a bemutató előtt.

---

# 2026-10-14 – Melegebb, egyedibb paletta + két új igény a fejlesztőtől

## 0. Fejléc

| Mező | Érték |
| --- | --- |
| Dátum | 2026-10-14 |
| Eszköz / modell | Cline (VS Code) + Claude |
| Feladat típusa | design finomítás + két új funkció |
| Eredmény | `typecheck` 0 hiba, 21/21 teszt (6 új), `build` sikeres |
| Kapcsolódó | `docs/design.md`, `docs/terv.md`, `docs/dontesek.md` (D-0005) |

## 1. Cél

A fejlesztő visszajelzése: „lehetnének melegebb színek, nagyon világos a világos, és **egy kicsit látszik, hogy AI-val készült** – legyen egyedibb.” Ehhez kapcsolódva két új üzleti igény is érkezett.

## 2. Az új igények (emberi döntések)

1. **A kiadási határidő alapesetben határozatlan.** → a `due_at` null-t is tárolhat; a „Lejárt” állapot csak kitöltött határidőnél értelmezhető.
2. **Gyorsan lehessen keresni a raktárban lévő és a kiadott ruhák között.** → gyors szűrő a lista tetején, **darabszámmal**, egy kattintással. A „Kiadva” csoportba a lejárt ruha is beletartozik (ez az én javaslatom volt, a fejlesztő elfogadta).

## 3. Az AI szerepe és a módosítások

| # | Mit adott az AI | Amit a fejlesztő tett vele | Megjegyzés |
| --- | --- | --- | --- |
| 1 | Első paletta: szinte fehér „papír” (oklch 0.985), zöld akcentus | Elutasította: „nagyon világos, és látszik, hogy AI-val készült” | A zöld/kék akcentus és a hófehér háttér a „generikus szoftver” benyomást adja |
| 2 | Második paletta: meleg vászon (0.955), **mahagóni** akcentus, meleg sötét umbra sötét módban | Elfogadta | A világos mód érezhetően melegebb, a sötét mód nem fekete |
| 3 | Finom **szövés-textúra** CSS-ből (nem kép!) és **saját SVG-rozetta** márkajel | Elfogadta | Ez adja az egyedi jelleget, letöltés nélkül |
| 4 | A készlet-szűrő logikája (`keszlet` URL-paraméter, darabszámok a többi szűrő figyelembevételével) | Elfogadta | A számok a *másik* csoport méretét is mutatják – így nem kell átkattintani |
| 5 | A határozatlan határidő kezelése (`DueDate` komponens, jelvény-logika, mintaadat) | Elfogadta | A határidő nélküli kiadás soha nem lesz „lejárt” |

## 4. Hol hibázott az eszköz (és mi a tanulság)

| # | Történés | Tanulság |
| --- | --- | --- |
| 1 | A mintapéldányon a fejlesztő dev szervere futott, és a **build ellenőrzés összeakadt vele** („Terminate batch job…”) | Az ellenőrző parancsok előtt meg kell nézni, hogy fut-e fejlesztői szerver; a buildet nem szabad a dev szerverrel azonos terminálban indítani. A portot ezután minden build előtt ellenőriztem. |
| 2 | A szerkesztés közben a dev szerver átmeneti hibákat mutatott (hiányzó import, `null.localeCompare`) | A hot-reload közbeni állapot **nem bizonyíték** semmire: a hibát csak akkor szabad valósnak tekinteni, ha a `typecheck` és a teszt is jelzi. A két összetartozó szerkesztést egy menetben kell elvégezni, nem kettébontva. |
| 3 | A szövés-textúra első ötlete kép lett volna | Kép helyett CSS-minta: nulla letöltés, mindkét témában vezérelhető (`--weave`), és nem avul el. |

## 5. Hogyan ellenőriztem

- `npx tsc --noEmit` → kilépési kód **0**.
- `npx vitest run` → **21/21 zöld**; ebből 6 új teszt: a készlet-szűrő szétválasztja a raktárat és a kiadottakat, a lejárt a kiadottak közé tartozik, a darabszámok a többi szűrőt is figyelik, a készlet bekerül az URL-be, az érvénytelen érték nem, a határidő nélküli ruha rendezésnél a végére kerül.
- A 3000-es port ellenőrzése **után** `pnpm build` → „Compiled successfully”.
- **Amit nem tudtam ellenőrizni:** hogy a meleg paletta tényleg jól néz-e ki – ez emberi szem döntése; a kontraszt (AA) mérése is a fejlesztőre marad.

## 6. Következő lépések

- [ ] ESLint + CI beállítása.
- [ ] Adatmodell és migrációk (a határozatlan határidő mostantól a séma követelménye: `due_at` null megengedett).
- [ ] A kontraszt ellenőrzése és a szín hangolása a bemutató előtt (a tokenek neve nem változik).

---

# 2026-10-14 – Kódrendezés az átláthatóságért + kód-térkép kezdőknek

## 0. Fejléc

| Mező | Érték |
| --- | --- |
| Dátum | 2026-10-14 |
| Eszköz / modell | Cline (VS Code) + Claude |
| Feladat típusa | refaktor + dokumentáció |
| Eredmény | `typecheck` 0 hiba, **21/21 teszt**, `build` sikeres, 8 útvonal 200; 46 → 43 fájl |
| Kapcsolódó | `src/README.md` (új), `AGENTS.md`, `docs/design.md`, `README.md` |

## 1. Cél

A fejlesztő visszajelzése: „összeszervezettebb kód kellene az átláthatóság miatt; sok dolog szét van szedve, ami nem baj, de **nem vagyok jártas TypeScriptben és Reactben**". Vagyis nem a fájlszám a baj, hanem hogy **nem lehet tudni, hova kell nyúlni**, és néhány fájlnév talányos.

## 2. Amit átalakítottam (viselkedés nem változott)

| # | Előtte | Utána | Miért |
| --- | --- | --- | --- |
| 1 | `lib/utils.ts` (3 sor) | `components/ui/cn.ts` | Az `utils` a legbeszédesebb név a világon; a `cn` kizárólag megjelenítési ügy, ezért a `lib`-ben sem volt jó helyen |
| 2 | `ui/badge.tsx` + `ui/status-badge.tsx` | **egy** `ui/badge.tsx` | Két hasonló nevű fájl ugyanarra a fogalomra; most egy szín-térkép van, nem kettő |
| 3 | `ui/field.tsx` | `ui/form.tsx` | „field" helyett „form" – egyértelmű, hogy az űrlapelemek vannak benne |

---

# 2026-10-21 – Élő keresés, többes törlés, nem kötelező mezők, séma-dokumentáció

- **Menet:** Cline (Claude) · kód + teszt + dokumentáció · `src/components/ui`, `src/server/**`, `src/app/**`, `docs/adatbazis.md`, `docs/testreszabhatosag.md`
- **Cél (fejlesztői kérés):** gyorsabb keresés gépelés közben; több elem egyszerre törölhető a törzsadatoknál; a méret/szín/érték ne legyen kötelező, helyette rövid szöveges jellemző; az azonosító lehessen kézi; legyen adatbázis-séma dokumentum és testreszabhatósági útmutató; csak admin nyúlhasson az adatbázishoz; mobil nézet.
- **AI szerepe:** a komponensek (`LiveSearch`, `SelectAllCheckbox`), a szolgáltatások bővítése (kézi kód, többes törlés, adatbázis-műveletek), a két új dokumentum és a tesztek.
- **Fő döntések (emberi jóváhagyással):** a `color` megmarad kiegészítő adatnak, de a **`label`** lesz a hangsúlyos szöveges jellemző; a többes törlés **mindent vagy semmit** elven működik (ha bármelyik elem használatban van, egyik sem törlődik); az adatbázis-műveletek új jogosultságot kaptak (`database:manage`, csak admin).
- **Új fájlok:** `src/components/ui/live-search.tsx`, `src/components/ui/select-all-checkbox.tsx`, `src/server/services/database.ts`, `src/server/actions/database.actions.ts`, `src/app/(app)/beallitasok/adatbazis/page.tsx`, `docs/adatbazis.md`, `docs/testreszabhatosag.md`.
- **Sémaváltozás (októberi JSON-tárban is):** `size`, `color`, `value` → `| null`; új `label`; a `Garment` típus, a Zod séma, az űrlapok, a lista és a részletoldal ehhez igazodik; a keresés a `label`-t is nézi.

---

# 2026-10-21 – Biztonsági frissítés (Next 16.4.5) és testreszabás felület

## A) `next upgrade --agent=security`

- **Menet:** Cline (Claude) · karbantartás · `package.json`, `pnpm-lock.yaml`, `next.config.ts`
- **Kiindulás:** a fejlesztő bemásolta a parancsot: `next upgrade --agent=security`. A Next CLI **létező** parancsa; a futás eredménye: „Next.js 16.4.0 → 16.4.5 … mert a telepített verziót publikált biztonsági tanácsadás érinti”.
- **Duplikátum-ellenőrzés (a generált `shared.md` szerint):** nincs `next-upgrade:` marker a repóban; `package.json`-ban 16.4.0 volt; `git log`/`git branch -a` → egy ág (`main`), szinkronban az `origin/main`-nel, nincs folyamatban lévő upgrade commit. **A GitHub PR-ellenőrzés nem volt elérhető** (`gh` CLI nincs telepítve) – ezt jelentem, a frissítés ettől még elvégezhető.
- **Worktree:** a generált utasítás külön git worktree-t javasol, ha az app git repóban van. **Ezt nem tettem meg**, mert az `AGENTS.md` 14. pontja szerint az AI nem hoz létre ágat/worktree-t és nem nyúl a git állapotához. Helyette **helyben** frissítettem (a változás egy commit-tal visszafordítható).
- **Végrehajtás:** `pnpm add next@16.4.5`, `pnpm add -D eslint-config-next@16.4.5`; `experimental.agentUpgrade = "security"` bekerült a `next.config.ts`-be (a generált utasítás kérte; a 16.4.5 elfogadja, nincs TS-hiba).
- **Ellenőrzés:** `next --version` → **16.4.5** (pontosan a célverzió); `tsc` 0 hiba; `eslint` 0 probléma; **65/65 teszt**; `next build` sikeres; éles szerveren a fő oldalak 200/307 a várt módon.
- **Amit NEM tettem (és miért):** nem commitoltam és nem nyitottam draft PR-t, mert ehhez a fejlesztő engedélye kell (`AGENTS.md` 14. pont). A commit üzenet-javaslatot átadtam.
- **Nem frissült:** `react` 19.3.0, `tailwindcss` 4.3.3, `@types/node`, `eslint` – ezekre nem vonatkozik a tanácsadás, és a „same-major” utasítás csak a szükséges kompatibilitási frissítést kéri. A `pnpm outdated` szerint elérhetők (19.3.1, 4.3.5, 26.6.6, 10.14.0) – külön körben, saját döntéssel.

## B) Testreszabás felület (`/beallitasok/testreszabes`)

- **Cél:** a fejlesztő kérése – „a testreszabásnak is legyen felülete”.
- **Mit tud:** mezőnként **címke** (átnevezhető), **látható**, **kötelező**, **sorrend**. A „látható” és „kötelező” nem kozmetika: a ruha-szolgáltatás a beállításból ellenőriz (`fieldRequired`), a rejtett mező értékét pedig nem is tárolja.

---

# 2026-11-09 – Novemberi funkciók (kiadás–visszavétel, naplószűrés) és dokumentáció egyszerűsítése

- **Menet:** Cline (Claude) · kód + teszt + dokumentáció · `src/server/services/loans.ts`, `src/server/actions/loan.actions.ts`, `src/components/kiadas/loan-panels.tsx`, `src/app/(app)/kiadas/page.tsx`, `src/app/(app)/naplo/page.tsx`, `docs/*`, `README.md`
- **Cél:** a novemberi tématerv megvalósítása (több ruha kiadása, visszavétel állapot- és sérülésrögzítéssel, napló szűrése műveletre/tárgyra), valamint a dokumentáció rövidítése a könnyebb védhetőség érdekében.

---

# 2026-11-09 – Szögletesebb design, többszavas keresés, mobil túlcsordulás javítása

- **Menet:** Cline (Claude) · design + kód + teszt · `globals.css`, `sidebar.tsx`, `bottom-nav.tsx`, `app-shell.tsx`, `card.tsx`, `garment-filters.tsx`, `query.ts`, `kiadas/page.tsx`, `tagok/page.tsx`, `log.ts`
- **Cél:** kevésbé sablonos, szögletesebb megjelenés; mobilon (Firefox) az oldalirányú görgetés megszüntetése; többszavas keresés minden listán.
- **Változások:**
  - `--radius-sm` 6 → 2 px, `--radius-md` 10 → 3 px; háttér-szövés minta kivéve (tiszta vászon); aktív menüpont bal oldali `border-l-2` csíkkal; statisztika-kártya felső `border-t-2` kiemeléssel; mobil középső gomb szögletes.
  - Mobil túlcsordulás: a keresősáv `min-w-[220px]` és a `150px`-es szűrők kifolytak keskeny mobilon → rácsos tördelés (`basis-[calc(50%-0.25rem)]`, `w-full sm:...`), `min-w-0` a flex konténereken és `overflow-x-clip` a gyökéren.
  - Keresés: közös `matchesWords(haystack, query)` – több szóra, tetszőleges sorrendben, ékezet nélkül talál (pl. `varga csizma`) a ruháknál, kiadás/visszavételnél, tagoknál és a naplóban is.
- **Ellenőrzés:** `tsc` 0 hiba · `eslint` 0 probléma · **72/72 teszt** (1 új a többszavas keresésre) · `next build` sikeres.
- **Nincs commitolva** (AGENTS.md 14. pont).

- **Törölt:** `src/components/ui/coming-soon.tsx` (minden helykitöltő oldal elkészült).
- **Ellenőrzés:** `tsc` 0 hiba · `eslint` 0 probléma · **71/71 teszt** (6 új a kiadás–visszavételre) · `next build` sikeres · éles szerveren HTTP-vel végigpróbálva a teljes kiadás (`303 /kiadas?ok=issue`) → visszavétel (`303 /kiadas?ful=vissza&ok=return`) → napló (`?targy=...`) lánc.
- **Nincs commitolva** (AGENTS.md 14. pont).

---

# 2026-11-09 – November lezárása: számított „lejárt” állapot + szögletes katalógus-design

- **Menet:** Cline (Claude) · kód + design + teszt · `src/lib/status.ts` (új), `query.ts`, `services/garments.ts`, `ui/{badge,table,card,page-header,icons}.tsx`, `layout/{sidebar,topbar,bottom-nav}.tsx`, `globals.css`
- **Miért:** a novemberi pont „a ruhák aktuális státuszának megjelenítése” eddig a **tárolt** `status` mezőre épült, ezért egy lejárt határidő nem jelent meg „Lejárt”-ként. Emellett a fejlesztő kérése: a felület ne nézzen ki sablonosan.
- **Funkcionális változás:** új `src/lib/status.ts` (`isOverdue`, `effectiveStatus`, `isOut`). A lista, az összesítő, a szűrő és a quick filter mostantól a **számított** állapotot használja – a „lejárt” nem tárolt adat (`docs/adatbazis.md` elve szerint).
- **Design:** `--radius-sm/md = 0`; jelvények kitöltött pirula helyett **bal oldali vonal + szín**; a címek **serif** (`--font-serif`), a kódok **monospace** (`font-mono`); táblázat fejléc 2 px vonal + kis nagybetűs címke; oldalsáv **ikonok nélkül**, bal oldali jelölőcsíkkal; mobil középső gomb szögletes; „⋯” helyett szöveg; márkajel rozetta helyett **serif monogram**; `backdrop-blur` és háttérminta eltávolítva.
- **Ellenőrzés:** `tsc` 0 hiba · `eslint` 0 probléma · **75/75 teszt** (3 új a számított lejárt állapotra) · `next build` sikeres · éles szerveren: `/attekintes`, `/ruhak`, `/ruhak?statusz=overdue` (találat: igen), `/ruhak/uj`, `/kiadas`, `/kiadas?ful=vissza&q=csizma` (találat: igen), `/tagok`, `/naplo`, `/beallitasok/testreszabes` → mind **200**.
- **Nincs commitolva** (AGENTS.md 14. pont).


- **Adat:** `field_settings` az adattárban (`docs/adatbazis.md`), gyári alapértékek a `src/lib/fields.ts`-ben; `withDefaults()` pótolja a hiányzó sorokat (régi adatfájl).
- **Új fájlok:** `src/lib/fields.ts`, `src/server/services/settings.ts` + `settings.schema.ts`, `src/server/actions/settings.actions.ts`, `src/components/ruhak/garment-fields.tsx`, `src/app/(app)/beallitasok/testreszabes/page.tsx`.
- **Átírt:** `ruhak/uj`, `ruhak/[kod]/szerkesztes` (közös `GarmentFields`), `ruhak/[kod]` (a látható mezők és a saját címkék), `naplo` (mezőnevek + igen/nem), `nav`, `hu.ts`, `types.ts`, `permissions.ts` (`settings:write`, csak admin).
- **Ellenőrzés:** 5 új teszt (kötelező kikényszerítése, rejtett mező eldobása, rejtett nem lehet kötelező, címke átnevezése, lelketlen szerepkör tiltása); HTTP-vel végigpróbálva: beállítás mentése → `303 ?ok=1`, az űrlapon megjelenik az új címke („Hossz”), a kötelezővé tett méret nélküli mentés → `303 ?hiba=fieldRequired`.
- **Tanulság:** a dinamikus űrlapot érdemes **egy komponensbe** tenni (`GarmentFields`), különben a „új” és a „szerkesztő” képernyő szétcsúszik – pont ez történt volna, ha a mezőket a két oldalon külön írom.
- **Nincs commitolva** (AGENTS.md 14. pont).

- **Ellenőrzés:** `tsc` 0 hiba · `eslint` 0 probléma · **60 teszt zöld** (10 új: nem kötelező mezők, kézi azonosító 4 esete, többes törlés 3 esete, adatbázis-műveletek 2 esete) · `next build` sikeres.
- **Tanulság:** a „kötelező → nem kötelező” átállításnál **négy helyet** kell egyszerre módosítani (típus, Zod, űrlap, megjelenítés) – ezt most le is írtam a testreszabhatósági útmutatóban, hogy legközelebb ne kelljen újra kitalálni.
- **Nincs commitolva** (AGENTS.md 14. pont).

| 4 | `ruhak/quick-filter.tsx` + `ruhak/garment-filters.tsx` | egy `garment-filters.tsx` | Mindkettő szűrés → egy helyen a lista teljes szűrése |
| 5 | `ruhak/pagination-bar.tsx` + `ruhak/garment-table.tsx` | egy `garment-table.tsx` | A lapozás a lista megjelenítésének része → egy fájl: „a lista" |
| 6 | Az 5 helykitöltő képernyő bulletjei a `page.tsx`-ekben | `lib/i18n/hu.ts` (szótár) | **Ez megsértette a saját szabályunkat**: felhasználói szöveg nem lehet a kódban. Most a képernyők 5 sorosak |
| 7 | — | **ÚJ: `src/README.md`** | Kód-térkép: „hova nyúlj, ha…", a mappák szerepe, és 11 nyelvi elem magyarázata (`@/`, props, `"use client"`, `??`, `?.`, `readonly`, generikus, `as const`) |

## 3. Mit nem vontam össze (és miért)

- **A váz négy fájlja** (`app-shell`, `sidebar`, `topbar`, `bottom-nav`) külön maradt: összevonva az egész váz „use client" lenne, ami **több kódot küldene a telefonra**. Ez a szétválasztás nem esztétikai, hanem teljesítmény-ok.
- **A jól elnevezett, egyfunkciós fájlok** (`page-header.tsx`, `due-date.tsx`, `table.tsx`, `card.tsx`) maradtak: ezekre a névre pontosan lehet keresni, nincs bennük rejtett párhuzam.

## 4. Hogyan ellenőriztem

- A mechanikus import-átírást (18 fájl: `@/lib/utils` → `@/components/ui/cn`, `status-badge` → `badge`, `field` → `form`) **szkripttel** végeztem, utána `npx tsc --noEmit` → **0 hiba** (a tsc azonnal kiszűri az elrontott importot).
- `npx vitest run` → **21/21 zöld** (a logika változatlannak bizonyult).
- A 3000-es port ellenőrzése **után** `pnpm build` → „Compiled successfully"; majd éles szerver + 8 útvonal (köztük mind az 5 újraírt helykitöltő) → **mind 200**; a szervert leállítottam.
- Amit nem tudtam ellenőrizni: hogy a kód „kezdőbarát-e" – ez a fejlesztő olvasói élménye, és a `src/README.md`-t ezért bővíthetőnek szántam.

## 5. Tanulság

1. **Az átláthatóság nem a fájlszámtól függ.** A legnagyobb nyereség a **kód-térkép** és a **beszédes fájlnevek** voltak; az `utils.ts`, `field.tsx`, `status-badge.tsx` típusú nevek kerülnek a legtöbbe.
2. **A saját szabály ellenőrzése is feladat:** a helykitöltő oldalak szövegei hónapokig észrevétlenül bent maradtak volna a kódban.
3. Gépi úton (szkripttel) átírt import után **azonnal typecheck** – ez az egyetlen olcsó biztonsági háló ilyen refaktornál.

## 6. Következő lépések

- [ ] ESLint + CI beállítása.
- [ ] Adatmodell + első migrációk (Drizzle), majd a `lib/mock` törlése.
- [ ] A `src/README.md` bővítése, ha a fejlesztőnek új kérdése merül fel – ez a fájl az ő olvasói élményéért van.

---

# 2026-10-14 – ESLint + CI, és az adatmodell megtervezése

## 0. Fejléc

| Mező | Érték |
| --- | --- |
| Dátum | 2026-10-14 |
| Eszköz / modell | Cline (VS Code) + Claude |
| Feladat típusa | eszközök (lint, CI) + tervezés (adatmodell) |
| Eredmény | `pnpm lint` bevezetve (0 probléma), `typecheck` 0 hiba, 21/21 teszt; `docs/terv.md` adatmodell-szakasz elkészült |
| Kapcsolódó | `eslint.config.mjs`, `.github/workflows/ci.yml`, `docs/terv.md`, `src/components/theme-toggle.tsx` |

## 1. Cél

Két nyitott pont lezárása: **(a)** a kész-definíció eddig teljesületlen `pnpm lint` követelménye + CI, **(b)** az októberi mérföldkő fő eleme, az **adatmodell** (a tématerv kiemelten kéri az adatmodellt és az azonosítóképzést).

## 2. Amit elkészítettem

| # | Mi | Hol |
| --- | --- | --- |
| 1 | ESLint a Next 16 modern flat konfigurációjával + két saját szabály: `any` tilos, maradék `console.log` tilos | `eslint.config.mjs` |
| 2 | `pnpm lint` parancs | `package.json` |
| 3 | GitHub Actions: minden feltolásnál lint + typecheck + teszt + build | `.github/workflows/ci.yml` |
| 4 | **Adatmodell szakasz**: 10 tábla, ER-diagram, megkötések, indexek, azonosítóképzés, kiadás-visszavétel állapotgép | `docs/terv.md` |

## 3. Hol tévedtem, és mit javítottam (ez a menet tanulságai)

| # | Történés | Megoldás |
| --- | --- | --- |
| 1 | Az első ESLint-konfiguráció `FlatCompat`-tal próbálta bekötni a Next szabályait, és elhasalt („Converting circular structure to JSON") | **Elolvastam a csomag forráskódját** (`node_modules/eslint-config-next/dist/index.js`): a Next 16 már **natív flat configot** ad, ezért a `FlatCompat` eleve rossz út. A konfigurációt erre írtam át |
| 2 | A pnpm magától beszúrt egy `unrs-resolver: set this to true or false` sort a `pnpm-workspace.yaml`-ba, ami ütközött az én sorommal → érvénytelen YAML, minden parancs elhasalt | A meglévő sort kell `true`-ra állítani, nem újat felvenni. **Ezt kommentben leírtam a fájlba**, hogy legközelebb ne kerüljön elő |
| 3 | **Az ESLint azonnal talált egy valódi hibát a saját kódomban:** `react-hooks/set-state-in-effect` a témaváltóban (állapot szinkronizálása effekten belül) | Átírtam `useSyncExternalStore`-ra – ez a React ajánlott módja külső rendszer (`localStorage`) követésére, és hidratálási eltérést sem okoz |

## 4. Hogyan ellenőriztem

- `pnpm lint` → **0 probléma** (a javítás után).
- `npx tsc --noEmit` → kilépési kód **0**.
- `npx vitest run` → **21/21 zöld**.
- A `docs/terv.md` szerkezetét címsorok szerint ellenőriztem (a beszúrt szakasz a helyére került).
- **Amit nem tudtam ellenőrizni:** a CI tényleges lefutását – az csak a GitHubon, a feltolás után derül ki (a fejlesztő végzi a feltolást).

## 5. Emberi döntések (a terv, amit neked kell jóváhagynod)

1. `members` ≠ `profiles`: az egyesületi tag és a belépő fiók külön dolog.
2. Minden táblán `organization_id` (több egyesület előkészítése, funkció nélkül).
3. A „lejárt" **számított** jelző, nem tárolt állapot.
4. A `due_at` lehet üres (határozatlan határidő) – a megkötés csak a logikátlanságot tiltja.
5. Egy ruhán egyszerre egy nyitott kölcsönzés, **adatbázis-szintű** kényszerrel.

## 6. Következő lépések

- [ ] Drizzle séma + első migráció (a `docs/terv.md` adatmodellje alapján), majd a `lib/mock` törlése.
- [ ] D-0002 (bejelentkezés és szerepkörök) és D-0003 (egyedi azonosítók) döntés-dokumentum.
- [ ] A követelmények (felhasználói történetek) és az architektúra-szakasz a `docs/terv.md`-be.






---

# 2026-10-20 – Egyszerusites: kevesebb fajl, kevesebb hely

- **Menet:** Cline (Claude) · refaktor + dokumentáció · `src/lib/*`, `src/app/(app)/visszavetel`, `src/lib/nav.ts`, `docs/terv.md`
- **Cél:** a fejlesztő kérésére az október hatókörére szűkített, könnyebben átlátható projekt.
- **AI szerepe:** felmérte a fájlokat (60 követett fájl), javasolta és elvégezte az alábbiakat.
- **Változások:**
  - `src/lib/mock/` mappa megszűnt: `mock/types.ts` → `lib/types.ts` (tartós típusok), `mock/data.ts` → `lib/mock-data.ts` (ideiglenes, adatbázisnál törlődik). Nincs már egyfájlos almappa.
  - A `/visszavetel` helykitöltő képernyő megszűnt: a kiadás és a visszavétel egy képernyő (`/kiadas`, két fül) – egy menüpont, kevesebb fájl, kevesebb szöveg. A `terv.md` ennek megfelelően frissült.
- **Ellenőrzés:** `tsc` 0 hiba, `eslint` 0 probléma, `vitest` 21/21, `next build` sikeres (a `.next` gyorsítótárat előtte töröltem, mert a törölt útvonalra hivatkozott).
- **Tanulság:** útvonal törlése után a `.next` mappát is törölni kell, különben a `typecheck` hamis hibát ad.
- **Nincs commitolva** (AGENTS.md 14. pont).

---

# 2026-10-20 – Októberi funkciók: bejelentkezés, jogosultságok, valódi mentés

- **Menet:** Cline (Claude) · kód + teszt + dokumentáció · `src/lib/*`, `src/server/**`, `src/app/**`, `docs/*`
- **Cél:** a tématerv októberi pontjai: adatmodell, azonosítóképzés, bejelentkezés, jogosultságok, törzsadat- és ruha/tag kezelés, egységtesztek – úgy, hogy a képernyőkön **működő funkció** legyen.
- **Emberi döntés:** nem vártunk az adatbázisra (D-0006). Kérés: „a már létrehozott oldalakon legyen valami funkció”.
- **AI szerepe:** a rétegek (services/actions/auth/db) és a képernyők megírása; a döntést a fejlesztő hagyta jóvá.
- **Új fájlok (fő):** `lib/result.ts`, `lib/permissions.ts`, `lib/code.ts`, `lib/options.ts`, `server/db/store.ts`, `server/db/audit.ts`, `server/services/{garments,members,taxonomy,log}.ts` + `*.schema.ts`, `server/actions/*.actions.ts`, `server/auth/session.ts`, `tagok/uj`, `tagok/[id]/szerkesztes`, `scripts/reset-data.mjs`, `vitest.config.ts`.
- **Módosult:** `lib/types.ts` (Role, Actor, LogEntry), `lib/nav.ts` (jogosultság minden menüponton), `lib/i18n/hu.ts` (hibák, napló, szerepkörök), `layout`/`sidebar`/`topbar`/`bottom-nav` (bejelentkezett felhasználó), `globals.css` nem.
- **Függőség:** `zod` (a D-0001 keretben már engedélyezett) – **nem** új döntés.
- **Ellenőrzés:** `tsc` 0 hiba · `eslint` 0 probléma · **50 teszt zöld** (ebből 15 új szolgáltatásteszt) · `next build` sikeres · `next dev` indul.
  - **Éles szerveren, curl-lel, JavaScript nélkül:** anonim → 307 (bejelentkezés); admin → 200 minden oldalon; tag → 307 a tiltott oldalakon (törzsadatok, tagok, napló) és 200 a csak olvasható ruhalistán.
  - **Teljes lánc végigpróbálva űrlap-POST-tal (multipart + `$ACTION_ID` mező):** belépés → `303 /attekintes` + `Set-Cookie: rl_role=admin`; új ruha felvétele → `303 /ruhak/ING-0028`, a `.data/store.json`-ban megjelenik a ruha; a `/naplo` oldalon látszik a „Létrehozás" bejegyzés `TesztAdmin` névvel; az `ING-0028` adatlapja renderel. Kilépés → a sütik törlődnek.
- **Hibák, amiket menet közben találtam:** (1) a `vitest` nem ismerte a `@/` rövidítést → `vitest.config.ts`; (2) a `diffChanges` nem fogadott interfészt → generikus; (3) a `/tagok` oldalon **hiányzott** a szerveroldali jogosultság-ellenőrzés (csak a menü rejtette) → pótolva; (4) a `next start` a build után is előre renderelte az áttekintést, ezért `dynamic = "force-dynamic"`; (5) a PowerShell eldobja a `Cookie` fejlécet és az űrlap `encType`-ja `multipart/form-data` – ezért csak `curl.exe`-vel, multipart POST-tal volt tesztelhető.
- **Amit nem tudtam ellenőrizni:** a böngészős kattintást (nincs grafikus böngésző a környezetben) és a megjelenést – ezt egyszer emberi szemmel át kell nézni.
- **Nincs commitolva** (AGENTS.md 14. pont).


