/**
 * A tartomány típusai – angol azonosítókkal (AGENTS.md 3. pont).
 * Ezek lesznek az adatbázis-táblák típusai is, ezért már most a séma szerint vannak elnevezve.
 */

export type GarmentStatus = "available" | "loaned" | "overdue" | "repair" | "lost";
export type GarmentCondition = "new" | "good" | "worn" | "damaged";

/** Szerepkörök (AGENTS.md 1. pont): adminisztrátor, leltáros, tag. */
export type Role = "admin" | "inventory" | "member";

/** Egy tevékenység, amit jogosultsághoz kötünk. */
export type Action =
  | "garment:read"
  | "garment:write"
  | "garment:delete"
  | "member:read"
  | "member:write"
  | "taxonomy:write"
  | "loan:write"
  | "log:read"
  | "database:manage"
  | "settings:write";

/** A bejelentkezett felhasználó – ennyit tud a rendszer róla. */
export interface Actor {
  name: string;
  role: Role;
}


export interface GarmentType {
  /** Rövid kód, ez lesz az azonosító előtagja (pl. ING-0042). */
  code: string;
  name: string;
}

export interface Region {
  slug: string;
  name: string;
}

export interface Garment {
  /** Olvasható, egyedi azonosító a típus előtagjával. */
  inventoryCode: string;
  typeCode: string;
  regionSlug: string;
  /** Nem kötelező: lehet olyan darab, aminek nincs értelmezhető mérete. */
  size: string | null;
  /** Nem kötelező: a rövid jellemző (`label`) fontosabb, a szín kiegészítés. */
  color: string | null;
  /** Rövid, szabad szöveges jellemző, pl. „piros hímzés”, „ezüst sujtás”. */
  label: string | null;
  condition: GarmentCondition;
  status: GarmentStatus;
  /** Kiadás alatt: kinek és meddig. */
  loanedTo: string | null;
  dueAt: string | null;
  createdAt: string;
  /** Becsült érték forintban – nem minden darabnál ismert, ezért lehet üres. */
  value: number | null;
  notes: string | null;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  active: boolean;
  memberSince: string;
}

export interface Loan {
  id: string;
  inventoryCode: string;
  memberId: string;
  memberName: string;
  loanedAt: string;
  returnedAt: string | null;
  /** Határozatlan lehet: a kiadás alapesetben nem jár le. */
  dueAt: string | null;
  conditionOut?: GarmentCondition;
  conditionIn?: GarmentCondition | null;
  notes?: string | null;
}

/** A ruha űrlap testreszabható mezői. A típus és a tájegység mindig kötelező, ezért nincs itt. */
export type GarmentFieldKey = "label" | "size" | "color" | "condition" | "value" | "notes";

/** Egy mező beállításai – adminból szerkeszthető (docs/testreszabhatosag.md). */
export interface FieldSetting {
  key: GarmentFieldKey;
  /** A felületen megjelenő címke (átnevezhető). */
  label: string;
  visible: boolean;
  required: boolean;
  /** Növekvő sorrend az űrlapon. */
  order: number;
}

/** Amit a napló rögzít: ki, mikor, mit, mitől meddig. */
export type EntityKind = "garment" | "member" | "garmentType" | "region" | "auth" | "settings" | "loan";

export type LogAction = "create" | "update" | "delete" | "deactivate" | "activate" | "login" | "loan" | "return";

export interface LogChange {
  /** Mezőkulcs – a magyar címke a szótárból jön. */
  field: string;
  from: string;
  to: string;
}

export interface LogEntry {
  id: string;
  /** ISO időbélyeg. */
  at: string;
  actorName: string;
  actorRole: Role;
  action: LogAction;
  entity: EntityKind;
  /** Emberi azonosító: pl. `ING-0042` vagy a tag neve. */
  label: string;
  changes: readonly LogChange[];
}

