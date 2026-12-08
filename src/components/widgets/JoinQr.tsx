/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <ProgrammuebersichtQr recordId={<id of the veranstaltungen record>} size="34vh" />   → #/public/programmuebersicht?…=<that record>
 *   <VeranstaltungAnmeldenQr recordId={<id of the veranstaltungen record>} size="34vh" />   → #/public/veranstaltung-anmelden?…=<that record>
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „programmuebersicht“ for ONE veranstaltungen record — Besucher sehen alle Programmpunkte aller Veranstaltungen mit Beginn, Titel, Veranstaltung und Spielort, durchsuchen sie und filtern nach Sparte. Die Spielorte e */
export function ProgrammuebersichtQr({ recordId, ...qr }: ForRecord) {
  return <PublicPageQr entity="veranstaltungen" recordId={recordId} page="programmuebersicht" {...qr} />;
}
export function useProgrammuebersichtLink(recordId: string | null | undefined) {
  return usePublicPageLink('veranstaltungen', recordId, 'programmuebersicht');
}

/** „veranstaltung-anmelden“ for ONE veranstaltungen record — Über den Link einer Veranstaltung sehen Gäste diese Veranstaltung mit ihren Programmpunkten und der Zahl der freien Plätze (ohne Daten anderer Gäste). Sie melde */
export function VeranstaltungAnmeldenQr({ recordId, ...qr }: ForRecord) {
  return <PublicPageQr entity="veranstaltungen" recordId={recordId} page="veranstaltung-anmelden" {...qr} />;
}
export function useVeranstaltungAnmeldenLink(recordId: string | null | undefined) {
  return usePublicPageLink('veranstaltungen', recordId, 'veranstaltung-anmelden');
}
