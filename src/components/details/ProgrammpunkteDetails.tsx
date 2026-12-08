import type { Programmpunkte, Veranstaltungen, Spielorte } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface ProgrammpunkteDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Programmpunkte;
  /** N:1-Ziel „Veranstaltungen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  veranstaltungenList: Veranstaltungen[];
  /** Klick auf die Veranstaltungen-Relation → overlay.push auf dessen Detail. */
  onOpenVeranstaltungen?: (record: Veranstaltungen) => void;
  /** N:1-Ziel „Spielorte": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  spielorteList: Spielorte[];
  /** Klick auf die Spielorte-Relation → overlay.push auf dessen Detail. */
  onOpenSpielorte?: (record: Spielorte) => void;
}

export function ProgrammpunkteDetails({
  record,
  veranstaltungenList,
  onOpenVeranstaltungen,
  spielorteList,
  onOpenSpielorte,
}: ProgrammpunkteDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const veranstaltungTarget = veranstaltungenList.find(r => r.record_id === extractRecordId(record.fields.veranstaltung));
  const spielortTarget = spielorteList.find(r => r.record_id === extractRecordId(record.fields.spielort));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('programmpunkte', 'beginn')} value={record.fields.beginn} format="datetime" />
        <RecordField label={fieldLabel('programmpunkte', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('programmpunkte', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('programmpunkte', 'veranstaltung')}
          name={veranstaltungTarget ? (displayNameOf('veranstaltungen', veranstaltungTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[veranstaltungTarget?.fields.veranstalter].filter(Boolean).join(' · ') || undefined}
          onClick={veranstaltungTarget && onOpenVeranstaltungen ? () => onOpenVeranstaltungen!(veranstaltungTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('programmpunkte', 'spielort')}
          name={spielortTarget ? (displayNameOf('spielorte', spielortTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[spielortTarget?.fields.strasse, spielortTarget?.fields.hausnummer].filter(Boolean).join(' · ') || undefined}
          onClick={spielortTarget && onOpenSpielorte ? () => onOpenSpielorte!(spielortTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.PROGRAMMPUNKTE} recordId={record.record_id} readOnly={!perms.canWrite('programmpunkte')} />
    </>
  );
}
