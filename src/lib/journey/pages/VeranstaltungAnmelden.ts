/**
 * useVeranstaltungAnmeldenPage — the workings of the public page „veranstaltung-anmelden“, generated from the plan.
 * (designed page hook — a view `src/pages/public/VeranstaltungAnmeldenView.tsx` draws what it returns; without one the
 *  generated page `designed/VeranstaltungAnmelden` draws it)
 *
 * Über den Link einer Veranstaltung sehen Gäste diese Veranstaltung mit ihren Programmpunkten und der Zahl der freien Plätze (ohne Daten anderer Gäste). Sie melden sich mit Vorname, Nachname, E-Mail und Anzahl Personen an; die Plätze sind begrenzt.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port,
 * reads no link and sends nothing itself.
 *
 *   const page = useVeranstaltungAnmeldenPage();
 *   switch (page.state) { case 'open': …; case 'sent': …; case 'empty': …; … }
 *
 * States: loading · unavailable (not published, or it could not be read — `retry`) ·
 * missing-link (opened without its record, or the record is gone) · empty (nothing to answer
 * right now) · open (the visitor makes the entry) · sent (just sent — `entry.another()`).
 */
import type { JourneyRecord } from '@/lib/journey';
import { usePublicEntry, type PublicEntryView } from '@/lib/journey/usePublicEntry';
import type { EntityKey } from '@/lib/journey/rules';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { frameHeading, frameState, usePageFacts, usePageFrame, usePageLists, type PageList, type PageListDef } from '@/lib/journey/pageFrame';
import { ENTRIES } from '@/config/entries';

export const VeranstaltungAnmeldenSlug = 'veranstaltung-anmelden';

export type VeranstaltungAnmeldenState = 'loading' | 'unavailable' | 'missing-link' | 'empty' | 'open' | 'sent';
export type VeranstaltungAnmeldenFactKey = 'sparte' | 'datum' | 'veranstalter' | 'beschreibung' | 'maximale_plaetze';

export interface VeranstaltungAnmeldenFact {
  key: VeranstaltungAnmeldenFactKey;
  /** the field's label in the structure */
  label: string;
  /** the value as text (dates and choices formatted); never empty — an empty field is no fact */
  text: string;
}

export interface VeranstaltungAnmeldenPage {
  state: VeranstaltungAnmeldenState;
  /** the link record's name (its „titel“), else the page's own title */
  heading: string;
  /** the page's sentence under the heading (the owner's words, Seitenverwaltung) */
  lead: string;
  /** what the page says about its link record, in the plan's order; only filled fields */
  facts: VeranstaltungAnmeldenFact[];
  fact(key: VeranstaltungAnmeldenFactKey): string;
  /** the link record, once read */
  record: JourneyRecord | null;
  /** the entry: the shown record, the visitor's input and send, what was sent, the entries so far */
  entry: PublicEntryView;
  /** the lists the page shows beside its main part, by entity — narrowed to the link record and ordered (draw
   *  them where they help the visitor; `text(r, key)` reads a field, a reference by its record's name) */
  lists: Record<string, PageList>;
  retry(): void;
  base: PublicPageBase;
}

const FACTS: Array<{ key: VeranstaltungAnmeldenFactKey; label: string }> = [  { key: 'sparte', label: "Sparte" },  { key: 'datum', label: "Datum" },  { key: 'veranstalter', label: "Veranstalter" },  { key: 'beschreibung', label: "Beschreibung" },  { key: 'maximale_plaetze', label: "Maximale Anzahl Plätze" },];
const HEAD: EntityKey | null = 'veranstaltungen' as EntityKey;
/** the lists the page shows beside its main part (the plan's display lists) */
const LISTS_READ: PageListDef[] = [{"entity": "programmpunkte", "per": "veranstaltung", "sort": "beginn"}];

/** the design's steps: the visitor fields each step asks — [] = one card (checked against the page before the code) */
const STEPS: string[][] = [];
/** the design's last step „Alles richtig?“ before the send */
const REVIEW = true;

export function useVeranstaltungAnmeldenPage(): VeranstaltungAnmeldenPage {
  // the frame (base, door, link record, facts), then the page's one section with its send
  const frame = usePageFrame(VeranstaltungAnmeldenSlug, HEAD);
  const { base, record } = frame;
  const entry = usePublicEntry({ port: base.port, spec: ENTRIES[VeranstaltungAnmeldenSlug], linkedId: base.linkedId, draftKey: VeranstaltungAnmeldenSlug, steps: STEPS, review: REVIEW });
  const { facts, fact } = usePageFacts(record, FACTS);
  const lists = usePageLists(base.port, base.linkedId, LISTS_READ);
  const state: VeranstaltungAnmeldenState = frameState(base, frame.head)
    ?? (entry.status === 'loading' ? 'loading'
      : entry.status === 'error' ? 'unavailable'
        : entry.status === 'done' ? 'sent'
          : entry.status === 'empty' ? 'empty' : 'open');
  return {
    state,
    heading: frameHeading(base, record, 'titel'),
    lead: base.description,
    facts,
    fact,
    record,
    entry,
    lists,
    retry: () => { frame.reloadHead(); entry.reload(); },
    base,
  };
}
