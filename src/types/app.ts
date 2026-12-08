import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Spielorte {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    bezeichnung?: string;
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    standort?: GeoLocation; // { lat, long, info }
    beschreibung?: string;
  };
}

export interface Veranstaltungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    sparte?: LookupValue;
    datum?: string; // Format: YYYY-MM-DD oder ISO String
    beschreibung?: string;
    veranstalter?: string;
    maximale_plaetze?: number;
  };
}

export interface Programmpunkte {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: RecordUrl; // applookup -> URL zu 'Veranstaltungen' Record
    beginn?: string; // Format: YYYY-MM-DD oder ISO String
    titel?: string;
    spielort?: RecordUrl; // applookup -> URL zu 'Spielorte' Record
    beschreibung?: string;
  };
}

export interface Anmeldungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: RecordUrl; // applookup -> URL zu 'Veranstaltungen' Record
    vorname?: string;
    nachname?: string;
    email?: string;
    anzahl_personen?: number;
    bemerkung?: string;
  };
}

export const APP_IDS = {
  SPIELORTE: '6b182bfb6f012259c18c2876',
  VERANSTALTUNGEN: '6b182c03c81473bacbe468c6',
  PROGRAMMPUNKTE: '6b182c079f2adeeaf6a968bd',
  ANMELDUNGEN: '6b182c0bc4e63c119cdaf46c',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'veranstaltungen': {
    sparte: [{ key: "konzert", get label() { return lookupLabel('veranstaltungen', 'sparte', "konzert") ?? "Konzert"; } }, { key: "lesung", get label() { return lookupLabel('veranstaltungen', 'sparte', "lesung") ?? "Lesung"; } }, { key: "fuehrung", get label() { return lookupLabel('veranstaltungen', 'sparte', "fuehrung") ?? "Führung"; } }, { key: "sonstiges", get label() { return lookupLabel('veranstaltungen', 'sparte', "sonstiges") ?? "Sonstiges"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'spielorte': {
    'bezeichnung': 'string/text',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'postleitzahl': 'string/text',
    'stadt': 'string/text',
    'standort': 'geo',
    'beschreibung': 'string/textarea',
  },
  'veranstaltungen': {
    'titel': 'string/text',
    'sparte': 'lookup/select',
    'datum': 'date/date',
    'beschreibung': 'string/textarea',
    'veranstalter': 'string/text',
    'maximale_plaetze': 'number',
  },
  'programmpunkte': {
    'veranstaltung': 'applookup/select',
    'beginn': 'date/datetimeminute',
    'titel': 'string/text',
    'spielort': 'applookup/select',
    'beschreibung': 'string/textarea',
  },
  'anmeldungen': {
    'veranstaltung': 'applookup/select',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'anzahl_personen': 'number',
    'bemerkung': 'string/textarea',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateSpielorte = StripLookup<Spielorte['fields']>;
export type CreateVeranstaltungen = StripLookup<Veranstaltungen['fields']>;
export type CreateProgrammpunkte = StripLookup<Programmpunkte['fields']>;
export type CreateAnmeldungen = StripLookup<Anmeldungen['fields']>;