import { IconCalendarEvent, IconMapPin } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { useProgrammuebersichtPage } from '@/lib/journey/pages/Programmuebersicht';
import { MapWidget } from '@/components/widgets/MapWidget';
import { PublicShell } from '@/components/PublicShell';

type Point = { lat: number; long: number; info?: string };

function pointOf(v: unknown): Point | null {
  if (!v || typeof v !== 'object') return null;
  const p = v as Partial<Point>;
  return typeof p.lat === 'number' && typeof p.long === 'number' ? { lat: p.lat, long: p.long, info: p.info } : null;
}

export default function ProgrammuebersichtView() {
  const page = useProgrammuebersichtPage();

  if (page.state === 'loading') return <PublicShell loading />;
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }
  if (page.state === 'unavailable') {
    return (
      <PublicShell>
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-sm">{tx('Die Seite konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11 min-w-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }

  const punkte = page.lists.programmpunkte;
  const orte = page.lists.spielorte;
  const events = page.list.records;

  const markers = (orte?.records ?? []).flatMap(r => {
    const p = pointOf(r.fields.standort);
    return p ? [{ id: r.id, lat: p.lat, long: p.long, title: orte.text(r, 'bezeichnung') || '—', subtitle: p.info || undefined }] : [];
  });

  return (
    <PublicShell title={page.heading} description={page.lead || undefined}>
      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-3" aria-labelledby="prog-h">
          <h2 id="prog-h" className="text-lg font-semibold">{tx('Programm')}</h2>
          {punkte && punkte.records.length > 0 ? (
            <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card" data-list-records="list">
              {punkte.records.map(r => (
                <li key={r.id} className="flex gap-3 p-3 sm:p-4" data-list-record={r.id}>
                  <IconCalendarEvent size={20} stroke={1.5} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-muted-foreground">{punkte.text(r, 'beginn')}</p>
                    <p className="font-semibold leading-snug">{punkte.text(r, 'titel') || '—'}</p>
                    <p className="text-sm">{punkte.text(r, 'veranstaltung')}</p>
                    {punkte.text(r, 'spielort') ? (
                      <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                        <IconMapPin size={14} stroke={1.5} className="shrink-0" aria-hidden="true" />
                        <span className="min-w-0 break-words">{punkte.text(r, 'spielort')}</span>
                      </p>
                    ) : null}
                    {punkte.text(r, 'beschreibung') ? (
                      <p className="mt-1 whitespace-pre-line text-sm">{punkte.text(r, 'beschreibung')}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : events.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2" data-list-records="cards">
              {events.map(r => (
                <li key={r.id} className="rounded-2xl border border-border bg-card p-4" data-list-record={r.id}>
                  <p className="text-lg font-semibold leading-snug">{page.list.text(r, 'titel') || '—'}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[page.list.text(r, 'datum'), page.list.text(r, 'sparte')].filter(Boolean).join(' · ')}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground" data-list-empty="">
              {tx('Das Programm wird gerade zusammengestellt. Schau bald wieder vorbei.')}
            </p>
          )}
        </section>

        {orte && orte.records.length > 0 ? (
          <section className="flex flex-col gap-3" aria-labelledby="orte-h">
            <h2 id="orte-h" className="text-lg font-semibold">{tx('Spielorte')}</h2>
            {markers.length > 0 ? (
              <div className="h-80 overflow-hidden rounded-2xl border border-border sm:h-96" data-list-map="">
                <MapWidget markers={markers} />
              </div>
            ) : null}
            <ul className="grid gap-3 sm:grid-cols-2">
              {orte.records.map(r => (
                <li key={r.id} className="rounded-2xl border border-border bg-card p-4">
                  <p className="font-semibold leading-snug">{orte.text(r, 'bezeichnung') || '—'}</p>
                  <p className="text-sm text-muted-foreground">
                    {[[orte.text(r, 'strasse'), orte.text(r, 'hausnummer')].filter(Boolean).join(' '),
                      [orte.text(r, 'postleitzahl'), orte.text(r, 'stadt')].filter(Boolean).join(' ')].filter(Boolean).join(', ')}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </PublicShell>
  );
}
