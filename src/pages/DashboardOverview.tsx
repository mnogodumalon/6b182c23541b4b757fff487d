import { useMemo, useState } from 'react';
import { addDays, format } from 'date-fns';
import { IconAlertTriangle, IconCalendarEvent, IconCalendarPlus, IconLink, IconListDetails, IconSearch, IconTicket, IconUserPlus, IconX } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import type { Veranstaltungen } from '@/types/app';
import { LOOKUP_OPTIONS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { formatDate, lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { countOf } from '@/config/plan';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { MapWidget, type MapMarker } from '@/components/widgets/MapWidget';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';
import { VeranstaltungAnmeldenQr, ProgrammuebersichtQr } from '@/components/widgets/JoinQr';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Filter = 'all' | 'soon' | 'almost' | 'noprogram';

const FLOW_NEW = '#/intents/veranstaltung-mit-programm-anlegen';
const FLOW_SIGNUP = '#/intents/anmeldung-erfassen';

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { spielorte, veranstaltungen, programmpunkte, anmeldungen } = data;
  const crud = useEntityCrud(data);
  const enrichedProgrammpunkte = crud.enriched.programmpunkte;
  const clock = useClock();

  const [filter, setFilter] = useState<Filter>('all');
  const [sparte, setSparte] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [linkId, setLinkId] = useState<string | null>(null);

  const today = format(clock, 'yyyy-MM-dd');
  const soonEnd = format(addDays(clock, 3), 'yyyy-MM-dd');

  // Auslastung je Veranstaltung
  const stats = useMemo(() => {
    const booked = new Map<string, number>();
    for (const a of anmeldungen) {
      const id = extractRecordId(a.fields.veranstaltung);
      if (!id) continue;
      booked.set(id, (booked.get(id) ?? 0) + (a.fields.anzahl_personen ?? 0));
    }
    const prog = new Map<string, number>();
    for (const p of programmpunkte) {
      const id = extractRecordId(p.fields.veranstaltung);
      if (!id) continue;
      prog.set(id, (prog.get(id) ?? 0) + 1);
    }
    return veranstaltungen.map(v => {
      const max = v.fields.maximale_plaetze ?? 0;
      const b = booked.get(v.record_id) ?? 0;
      const day = (v.fields.datum ?? '').slice(0, 10);
      return {
        v,
        day,
        max,
        booked: b,
        free: Math.max(0, max - b),
        fill: max > 0 ? b / max : 0,
        programs: prog.get(v.record_id) ?? 0,
        upcoming: day >= today,
      };
    });
  }, [veranstaltungen, anmeldungen, programmpunkte, today]);

  type Stat = (typeof stats)[number];
  const byDay = (a: Stat, b: Stat) => (a.day ?? '').localeCompare(b.day ?? '');
  const upcoming = useMemo(() => stats.filter(s => s.upcoming).sort(byDay), [stats]);
  const soon = upcoming.filter(s => s.day <= soonEnd);
  const almost = upcoming.filter(s => s.max > 0 && s.fill >= 0.8);
  const noProgram = upcoming.filter(s => s.programs === 0);
  const withoutSignups = upcoming.filter(s => s.booked === 0).slice(0, 8);
  const totalMax = upcoming.reduce((n, s) => n + s.max, 0);
  const totalBooked = upcoming.reduce((n, s) => n + s.booked, 0);

  const sparteOptions = LOOKUP_OPTIONS['veranstaltungen']?.sparte ?? [];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = stats.filter(s => {
      if (sparte && lookupKey(s.v.fields.sparte) !== sparte) return false;
      if (q && !`${s.v.fields.titel ?? ''} ${s.v.fields.veranstalter ?? ''}`.toLowerCase().includes(q)) return false;
      if (filter === 'soon') return s.upcoming && s.day <= soonEnd;
      if (filter === 'almost') return s.upcoming && s.max > 0 && s.fill >= 0.8;
      if (filter === 'noprogram') return s.upcoming && s.programs === 0;
      return true;
    });
    // kommende zuerst (aufsteigend), vergangene danach
    list = [...list.filter(s => s.upcoming).sort(byDay), ...list.filter(s => !s.upcoming).sort((a, b) => byDay(b, a))];
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats, sparte, query, filter, soonEnd]);

  const shown = showAll ? visible : visible.slice(0, 12);

  const markers: MapMarker[] = spielorte.flatMap(o => {
    const geo = o.fields.standort;
    if (!geo) return [];
    return [{
      id: `spielort:${o.record_id}`,
      lat: geo.lat,
      long: geo.long,
      title: o.fields.bezeichnung ?? '',
      subtitle: geo.info,
    }];
  });

  const chartRows: ChartRow<(typeof enrichedProgrammpunkte)[number]>[] = enrichedProgrammpunkte.map(p => ({
    id: `programmpunkt:${p.record_id}`,
    data: p,
  }));

  const openEvent = (id: string) => {
    const v = veranstaltungen.find(x => x.record_id === id);
    if (v) crud.veranstaltungen.openDetail(v);
  };
  const goSignup = () => { window.location.hash = FLOW_SIGNUP; };

  const todays = upcoming.filter(s => s.day === today);
  const nextTitles = (upcoming.length ? upcoming.slice(0, 3) : []).map(s => s.v.fields.titel ?? '');
  const linkEvent: Veranstaltungen | undefined = veranstaltungen.find(v => v.record_id === linkId);

  let context: string;
  if (veranstaltungen.length === 0) {
    context = tx('Lege die erste Veranstaltung der Kulturtage an.');
  } else if (todays.length > 0) {
    context = tx`Heute: ${namen(todays.map(s => s.v.fields.titel ?? ''))} — ${countOf('anmeldungen', todays.reduce((n, s) => n + s.booked, 0), appLabel('anmeldungen'))} Personen angemeldet.`;
  } else if (nextTitles.length > 0) {
    context = tx`Als Nächstes: ${namen(nextTitles)} — noch ${totalMax - totalBooked} freie Plätze insgesamt.`;
  } else {
    context = tx('Alle Veranstaltungen sind vorbei — Zeit für die Auswertung.');
  }

  const toggleFilter = (f: Filter) => setFilter(cur => (cur === f ? 'all' : f));

  const hero = almost.length > 0 ? (
    <HeroBanner
      icon={<IconAlertTriangle size={18} />}
      action={{ label: tx('Anzeigen'), onClick: () => { setFilter('almost'); setSparte(null); setQuery(''); } }}
    >
      <b>{namen(almost.map(s => s.v.fields.titel ?? ''))}</b>{' '}
      {almost.every(s => s.free === 0) ? tx('ist ausgebucht.') : tx('ist fast ausgebucht — wenige Plätze frei.')}
    </HeroBanner>
  ) : null;

  const kpis = veranstaltungen.length === 0 ? undefined : (
    <StatStrip>
      <StatStripItem
        title={tx('Nächste 3 Tage')}
        value={soon.length}
        icon={<IconCalendarEvent size={18} className="text-muted-foreground" />}
        onClick={() => toggleFilter('soon')}
        active={filter === 'soon'}
      />
      <StatStripItem
        title={tx('Ohne Programmpunkte')}
        value={noProgram.length}
        icon={<IconListDetails size={18} className="text-muted-foreground" />}
        tone={noProgram.length > 0 ? 'warning' : 'default'}
        onClick={() => toggleFilter('noprogram')}
        active={filter === 'noprogram'}
      />
      <StatStripItem
        title={tx('Plätze belegt')}
        value={totalMax > 0 ? `${totalBooked} / ${totalMax}` : '—'}
        icon={<IconTicket size={18} className="text-muted-foreground" />}
      />
    </StatStrip>
  );

  const primary = (
    <div className="space-y-4">
      <div className="rounded-[27px] bg-card p-4 shadow-lg overflow-hidden space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-48">
            <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={e => setQuery(e.target.value)} placeholder={tx('Veranstaltung suchen')} className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sparteOptions.map(o => (
              <Button
                key={o.key}
                size="sm"
                variant={sparte === o.key ? 'default' : 'outline'}
                onClick={() => setSparte(cur => (cur === o.key ? null : o.key))}
              >
                {o.label}
              </Button>
            ))}
          </div>
        </div>
        {filter !== 'all' && (
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
          >
            {filter === 'soon' ? tx('Nächste 3 Tage') : filter === 'almost' ? tx('Fast ausgebucht') : tx('Ohne Programmpunkte')}
            <IconX size={12} />
          </button>
        )}
      </div>

      {linkEvent && (
        <div className="rounded-[27px] bg-card p-5 shadow-lg overflow-hidden space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate font-semibold">{linkEvent.fields.titel}</h3>
              <p className="text-xs text-muted-foreground">{tx('Links für Newsletter und Aushang')}</p>
            </div>
            <Button size="icon" variant="ghost" onClick={() => setLinkId(null)} aria-label={tx('Schließen')}>
              <IconX size={16} />
            </Button>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium">{tx('Anmeldelink')}</p>
              <VeranstaltungAnmeldenQr recordId={linkEvent.record_id} size={160} title={tx('QR-Code zur Anmeldung')} linkClassName="break-all text-xs" />
            </div>
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium">{tx('Programmübersicht')}</p>
              <ProgrammuebersichtQr recordId={linkEvent.record_id} size={160} title={tx('QR-Code zur Programmübersicht')} linkClassName="break-all text-xs" />
            </div>
          </div>
        </div>
      )}

      {shown.length === 0 ? (
        <div className="rounded-[27px] bg-card p-8 text-center text-sm text-muted-foreground shadow-lg">
          {tx('Keine Veranstaltung passt zu diesem Filter.')}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map(s => {
            const pct = Math.min(100, Math.round(s.fill * 100));
            const full = s.max > 0 && s.free === 0;
            const nearly = !full && s.max > 0 && s.fill >= 0.8;
            const bar = full ? 'bg-destructive' : nearly ? 'bg-amber-500' : 'bg-emerald-500';
            return (
              <div
                key={s.v.record_id}
                role="button"
                tabIndex={0}
                onClick={() => openEvent(s.v.record_id)}
                onKeyDown={e => { if (e.key === 'Enter') openEvent(s.v.record_id); }}
                className={`cursor-pointer overflow-hidden rounded-[27px] bg-card p-5 shadow-lg transition hover:shadow-xl ${s.upcoming ? '' : 'opacity-60'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {formatDate(s.v.fields.datum)} · {s.v.fields.sparte?.label ?? '—'}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 font-semibold">{s.v.fields.titel}</h3>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs">
                    <span className="font-medium">{s.booked} / {s.max}</span>{' '}
                    <span className={full ? 'font-medium text-destructive' : nearly ? 'font-medium text-amber-600' : 'text-muted-foreground'}>
                      {full ? tx('ausgebucht') : tx`${s.free} Plätze frei`}
                    </span>
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {s.programs === 0 ? tx('Noch ohne Programmpunkte') : countOf('programmpunkte', s.programs, appLabel('programmpunkte'))}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={e => { e.stopPropagation(); setLinkId(cur => (cur === s.v.record_id ? null : s.v.record_id)); }}
                  >
                    <IconLink size={14} className="shrink-0" />
                    {tx('Anmeldelink')}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {visible.length > 12 && (
        <div className="text-center">
          <Button variant="ghost" size="sm" onClick={() => setShowAll(v => !v)}>
            {showAll ? tx('Weniger anzeigen') : tx`Alle ${visible.length} anzeigen`}
          </Button>
        </div>
      )}
    </div>
  );

  const aside = (
    <>
      <WorkList
        title={tx('Noch ohne Anmeldung')}
        max={6}
        items={withoutSignups.map(s => ({
          id: s.v.record_id,
          title: s.v.fields.titel ?? '',
          secondLine: (
            <>
              <span className="font-medium text-amber-600">{tx('Keine Anmeldung')}</span>
              <span className="text-muted-foreground"> · {formatDate(s.v.fields.datum)}</span>
            </>
          ),
          action: { label: tx('Anmeldung erfassen'), onClick: goSignup },
        }))}
        onItemClick={openEvent}
        empty={{
          text: upcoming.length > 0 ? tx('Für alle kommenden Veranstaltungen gibt es schon Anmeldungen.') : tx('Keine kommenden Veranstaltungen.'),
          action: { label: tx('Veranstaltung anlegen'), onClick: () => { window.location.hash = FLOW_NEW; } },
        }}
      />
      <ChartWidget
        title={tx('Programmpunkte pro Tag')}
        rows={chartRows}
        dimension={{ kind: 'time', accessor: r => r.data.fields.beginn ?? null, bucket: 'day', label: tx('Tag') }}
        timeEnd={today}
      />
      <MapWidget
        markers={markers}
        onMarkerClick={m => {
          const rec = spielorte.find(o => o.record_id === m.id.split(':')[1]);
          if (rec) crud.spielorte.openDetail(rec);
        }}
      />
    </>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{context}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <a href={FLOW_NEW}>
              <IconCalendarPlus size={16} className="shrink-0" />
              {tx('Veranstaltung anlegen')}
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={FLOW_SIGNUP}>
              <IconUserPlus size={16} className="shrink-0" />
              {tx('Anmeldung erfassen')}
            </a>
          </Button>
        </div>
      </div>

      <DashboardGrid variant="wide" hero={hero} kpis={kpis} aside={aside} primary={primary} />
      {crud.surfaces}
    </div>
  );
}
