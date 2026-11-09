# Adatbázis-séma

> **Mit tartalmaz?** A rendszer adatmodelljét: táblák, oszlopok, típusok, megkötések, indexek – és a futtatható PostgreSQL DDL-t.
> **Kapcsolódó:** a testreszabás menete (`docs/testreszabhatosag.md`), a döntések (`docs/dontesek.md`), a képernyők (`docs/terv.md`).

**Állapot (2026-10-20).** A séma **rögzített**, de a futó rendszer még a helyi JSON-tárat használja
(`src/server/db/store.ts`, `.data/store.json`). A PostgreSQL bekötése novemberben történik
(Drizzle migrációk, lásd `docs/dontesek.md` D-0006). Ez a fájl a **terv és a DDL** igazságforrása:
a novemberi séma ebből készül.

## Elvek

1. **Elsődleges kulcs mindig `uuid`**, a felhasználó soha nem látja. A látható azonosító külön oszlop
   (`garments.inventory_code`, pl. `ING-0042`).
2. **Minden táblán `organization_id`** – több egyesület későbbi kiszolgálása miatt. Ma minden sor ugyanazt
   az értéket kapja; a funkció (váltás) később jön, a séma viszont már most helyes.
3. **Törlés helyett `is_active`** (soft delete), mert a napló és a kölcsönzések hivatkoznak a sorokra.
4. **Mindenhol időbélyeg** (`created_at`, `updated_at`), hogy a napló és a statisztika pontos legyen.
5. **A „lejárt” NEM tárolt adat**, hanem számított: `due_at < ma AND returned_at IS NULL`.
   Így nem kell éjszakai feladat a státuszok frissítésére.
6. **Nem kötelező mezők** (`size`, `color`, `label`, `value_huf`) `NULL`-t kapnak, nem üres szöveget.
7. **A napló külön táblában** (`activity_log`), csak beszúrás történik bele – módosítás és törlés tilos.

## Táblák

### `organizations` – egyesület

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | `gen_random_uuid()` |
| `name` | `text` | nem | egyesület neve |
| `created_at` | `timestamptz` | nem | `now()` |

### `profiles` – belépő felhasználó (fiók)

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | = `auth.users.id` (Supabase Auth) |
| `organization_id` | `uuid` | nem | → `organizations` |
| `display_name` | `text` | nem | a felületen látható név |
| `role` | `text` | nem | `admin` \| `inventory` \| `member` (CHECK) |
| `is_active` | `boolean` | nem | `true` |
| `created_at` | `timestamptz` | nem | `now()` |

> **Miért külön a `members`-től?** Az egyesületi tagnak nem kell fiókja, és a fióknak nem kell tagnak lennie
> (pl. adminisztrátor, aki nem táncol). A kettő opcionálisan összekapcsolható (`members.profile_id`).

### `members` – egyesületi tag

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | |
| `organization_id` | `uuid` | nem | → `organizations` |
| `profile_id` | `uuid` | igen | → `profiles` (ha van fiókja) |
| `name` | `text` | nem | |
| `email` | `text` | nem | egyedi egy szervezeten belül |
| `phone` | `text` | igen | |
| `is_active` | `boolean` | nem | `true` – deaktiválás, nem törlés |
| `member_since` | `date` | nem | |
| `created_at` | `timestamptz` | nem | |

### `garment_types` – ruhatípus

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | |
| `organization_id` | `uuid` | nem | → `organizations` |
| `code` | `varchar(4)` | nem | pl. `ING` – **ez lesz az azonosító előtagja** |
| `name` | `text` | nem | pl. „Ing” |
| `is_active` | `boolean` | nem | |
| `created_at` | `timestamptz` | nem | |

Egyedi: `(organization_id, code)`.

### `regions` – tájegység

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | |
| `organization_id` | `uuid` | nem | → `organizations` |
| `slug` | `varchar(40)` | nem | ékezet nélküli azonosító, pl. `kalotaszegi` |
| `name` | `text` | nem | pl. „Kalotaszegi” |
| `is_active` | `boolean` | nem | |
| `created_at` | `timestamptz` | nem | |

Egyedi: `(organization_id, slug)`.

### `garments` – ruha

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | |
| `organization_id` | `uuid` | nem | → `organizations` |
| `inventory_code` | `varchar(20)` | nem | `TÍPUS-SORSZÁM`, pl. `ING-0042` |
| `type_id` | `uuid` | nem | → `garment_types` (RESTRICT) |
| `region_id` | `uuid` | nem | → `regions` (RESTRICT) |
| `label` | `varchar(60)` | **igen** | rövid jellemző, pl. „piros hímzés” |
| `size` | `varchar(20)` | **igen** | ha nincs értelmezhető méret |
| `color` | `varchar(60)` | **igen** | kiegészítő adat |
| `condition` | `text` | nem | `new` \| `good` \| `worn` \| `damaged` (CHECK) |
| `status` | `text` | nem | `available` \| `loaned` \| `overdue` \| `repair` \| `lost` (CHECK) |
| `value_huf` | `integer` | **igen** | becsült érték forintban (lehet `numeric(12,2)` – lásd a testreszabási útmutatót) |
| `notes` | `text` | igen | hosszabb megjegyzés |
| `is_active` | `boolean` | nem | `true` |
| `created_at` | `timestamptz` | nem | |
| `updated_at` | `timestamptz` | nem | |

Egyedi: `(organization_id, inventory_code)`. Ellenőrzés: `value_huf >= 0`.

> **Fontos:** a `status` a **raktári** állapot (`available`, `repair`, `lost`), a kiadást a `loans` tábla írja le.
> A `loaned` / `overdue` értékek a felület számára számítottak – ezt a novemberi döntések (D-0002/0003) rögzítik.

### `loans` – kiadás

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | |
| `organization_id` | `uuid` | nem | → `organizations` |
| `garment_id` | `uuid` | nem | → `garments` (RESTRICT) |
| `member_id` | `uuid` | nem | → `members` (RESTRICT) |
| `loaned_at` | `date` | nem | |
| `due_at` | `date` | **igen** | határozatlan határidő = `NULL` |
| `returned_at` | `date` | igen | `NULL` = nyitott kiadás |
| `loaned_by` | `uuid` | nem | → `profiles` |
| `returned_by` | `uuid` | igen | → `profiles` |
| `condition_out` | `text` | nem | kiadáskori állapot |
| `condition_in` | `text` | igen | visszavételkori állapot |
| `notes` | `text` | igen | sérülés, megjegyzés |
| `created_at` | `timestamptz` | nem | |

**Részleges egyedi index:** egy ruhán egyszerre **egy nyitott** kiadás lehet.

```sql
create unique index loans_one_open_per_garment
  on loans (garment_id)
  where returned_at is null;
```

Ellenőrzés: `due_at is null or due_at >= loaned_at`, `returned_at is null or returned_at >= loaned_at`.

### `activity_log` – műveleti napló

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | |
| `organization_id` | `uuid` | nem | → `organizations` |
| `actor_id` | `uuid` | igen | → `profiles` (rendszerműveletnél üres) |
| `actor_name` | `text` | nem | pillanatkép: a név később is látszódjon |
| `actor_role` | `text` | nem | `admin` \| `inventory` \| `member` |
| `action` | `text` | nem | `create` \| `update` \| `delete` \| `activate` \| `deactivate` \| `login` |
| `entity` | `text` | nem | `garment` \| `member` \| `garmentType` \| `region` \| `auth` |
| `entity_label` | `text` | nem | pl. `ING-0042` (kereshető) |
| `changes` | `jsonb` | nem | `[{"field":"color","from":"piros","to":"kék"}]` |
| `created_at` | `timestamptz` | nem | |

Csak `INSERT` engedélyezett (a napló nem módosítható és nem törölhető).

### `code_sequences` – azonosító-sorszámok

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `organization_id` | `uuid` | PK (összetett) | → `organizations` |
| `type_code` | `varchar(4)` | PK (összetett) | pl. `ING` |
| `last_value` | `integer` | nem | utoljára kiadott sorszám |

Az azonosító kiadása **tranzakcióban**:

```sql
insert into code_sequences (organization_id, type_code, last_value)
values ($1, $2, 1)
on conflict (organization_id, type_code)
do update set last_value = code_sequences.last_value + 1
returning last_value;
```

Kézzel megadott azonosító esetén a `last_value`-öt a beszúrt sorszám fölé kell emelni
(`greatest(last_value, $sorszám)`), hogy később ne ütközzön.

### `field_settings` – mezőbeállítások (testreszabás)

| Oszlop | Típus | Null | Megjegyzés |
| --- | --- | --- | --- |
| `id` | `uuid` | PK | |
| `organization_id` | `uuid` | nem | → `organizations` |
| `field_key` | `varchar(20)` | nem | `label` \| `size` \| `color` \| `condition` \| `value` \| `notes` |
| `label` | `varchar(40)` | nem | a felületen megjelenő címke (átnevezhető) |
| `is_visible` | `boolean` | nem | látszik-e az űrlapon és az adatlapon |
| `is_required` | `boolean` | nem | kötelező-e (rejtett mező nem lehet kötelező) |
| `sort_order` | `integer` | nem | az űrlap sorrendje |

Egyedi: `(organization_id, field_key)`. Ellenőrzés: `not is_required or is_visible`.

> **Miért táblában?** Mert a beállítás adat, nem kód: az adminisztrátor a felületen módosítja, és a
> szerver ugyanazt a szabályt használja (a „kötelező” nem lehet csak kozmetika). Új **oszlop** felvétele
> viszont továbbra is kód + migráció – lásd `docs/testreszabhatosag.md`.

## Kapcsolatok

```mermaid
erDiagram
  organizations ||--o{ profiles : "fiokok"
  organizations ||--o{ members : "tagok"
  organizations ||--o{ garment_types : "tipusok"
  organizations ||--o{ regions : "tajegysegek"
  organizations ||--o{ garments : "ruhak"
  organizations ||--o{ loans : "kolcsonzesek"
  organizations ||--o{ activity_log : "naplo"
  organizations ||--o{ code_sequences : "sorszamok"
  profiles ||--o{ members : "fiok (opcionalis)"
  garment_types ||--o{ garments : "tipusa"
  regions ||--o{ garments : "tajegysege"
  garments ||--o{ loans : "kiadasai"
  members ||--o{ loans : "kolcsonzesei"
  profiles ||--o{ loans : "kiadta-vette"
```

## Indexek (és miért)

| Index | Mire |
| --- | --- |
| `garments (organization_id, status)` | a leggyakoribb szűrő (raktárban / kiadva) |
| `garments (type_id)`, `garments (region_id)` | típus- és tájegység-szűrő |
| `garments (organization_id, inventory_code)` egyedi | azonosító egyedisége + gyors keresés |
| `gin (inventory_code gin_trgm_ops)`, `gin (label gin_trgm_ops)` | részleges, ékezet nélküli keresés (több ezer ruha) |
| `loans (member_id) where returned_at is null` | „mi van nála?” |
| `loans (due_at) where returned_at is null` | lejárt határidők listája |
| `members (organization_id, name)` | tagkeresés |
| `activity_log (organization_id, created_at desc)` | napló lista (legújabb elöl) |

## Futtatható DDL

> Ez a novemberi migráció alapja. A `supabase`/`psql` ezt változtatás nélkül lefuttatja.

```sql
create extension if not exists pgcrypto;   -- gen_random_uuid()
create extension if not exists pg_trgm;    -- ékezet nélküli keresés

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key,                     -- = auth.users.id
  organization_id uuid not null references organizations (id) on delete restrict,
  display_name text not null,
  role text not null check (role in ('admin', 'inventory', 'member')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete restrict,
  profile_id uuid references profiles (id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  is_active boolean not null default true,
  member_since date not null default current_date,
  created_at timestamptz not null default now(),
  unique (organization_id, email)
);

create table garment_types (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete restrict,
  code varchar(4) not null,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, code)
);

create table regions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete restrict,
  slug varchar(40) not null,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create table garments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete restrict,
  inventory_code varchar(20) not null,
  type_id uuid not null references garment_types (id) on delete restrict,
  region_id uuid not null references regions (id) on delete restrict,
  label varchar(60),
  size varchar(20),
  color varchar(60),
  condition text not null default 'good' check (condition in ('new', 'good', 'worn', 'damaged')),
  status text not null default 'available'
    check (status in ('available', 'loaned', 'overdue', 'repair', 'lost')),
  value_huf integer check (value_huf is null or value_huf >= 0),
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, inventory_code)
);

create table loans (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete restrict,
  garment_id uuid not null references garments (id) on delete restrict,
  member_id uuid not null references members (id) on delete restrict,
  loaned_at date not null default current_date,
  due_at date,
  returned_at date,
  loaned_by uuid not null references profiles (id) on delete restrict,
  returned_by uuid references profiles (id) on delete set null,
  condition_out text not null default 'good',
  condition_in text,
  notes text,
  created_at timestamptz not null default now(),
  check (due_at is null or due_at >= loaned_at),
  check (returned_at is null or returned_at >= loaned_at)
);

create unique index loans_one_open_per_garment
  on loans (garment_id) where returned_at is null;

create table activity_log (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete restrict,
  actor_id uuid references profiles (id) on delete set null,
  actor_name text not null,
  actor_role text not null,
  action text not null,
  entity text not null,
  entity_label text not null,
  changes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table code_sequences (
  organization_id uuid not null references organizations (id) on delete cascade,
  type_code varchar(4) not null,
  last_value integer not null default 0,
  primary key (organization_id, type_code)
);

create table field_settings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations (id) on delete cascade,
  field_key varchar(20) not null,
  label varchar(40) not null,
  is_visible boolean not null default true,
  is_required boolean not null default false,
  sort_order integer not null default 0,
  unique (organization_id, field_key),
  check (not is_required or is_visible)
);

-- indexek
create index garments_status_idx on garments (organization_id, status);
create index garments_type_idx on garments (type_id);
create index garments_region_idx on garments (region_id);
create index garments_code_trgm_idx on garments using gin (inventory_code gin_trgm_ops);
create index garments_label_trgm_idx on garments using gin (label gin_trgm_ops);
create index loans_member_open_idx on loans (member_id) where returned_at is null;
create index loans_due_open_idx on loans (due_at) where returned_at is null;
create index members_name_idx on members (organization_id, name);
create index activity_log_recent_idx on activity_log (organization_id, created_at desc);

-- a napló csak bővíthető
revoke update, delete on activity_log from public;
```

## Változások

| Dátum | Változás |
| --- | --- |
| 2026-10-20 | Első verzió. Nem kötelező `size`, `color`, `value_huf`; új `label`; kézzel írt vagy generált `inventory_code`; `code_sequences`. |



