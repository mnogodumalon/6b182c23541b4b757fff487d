import { useEffect, useRef, type ReactNode } from 'react';
import { IconClock, IconMapPin, IconTicket } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { formatDateTime } from '@/lib/formatters';
import { fieldText } from '@/lib/journey';
import { useVeranstaltungAnmeldenPage } from '@/lib/journey/pages/VeranstaltungAnmelden';
import { Bound } from '@/components/blocks/Bound';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessCard } from '@/components/blocks/SuccessStep';
import { PublicShell } from '@/components/PublicShell';
import { CustomSlot } from '@/components/public/CustomSlot';

const SLUG = 'veranstaltung-anmelden';

export default function VeranstaltungAnmeldenView() {
  const page = useVeranstaltungAnmeldenPage();
  const e = page.entry;
  const thanksRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (page.state === 'sent') thanksRef.current?.focus?.();
  }, [page.state]);

  if (page.state === 'loading') return <PublicShell loading />;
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
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {page.base.linkedId
            ? tx('Diese Veranstaltung gibt es nicht mehr. Bitte nutze den aktuellen Link oder QR-Code.')
            : tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }

  const subject = e.subject;
  const free = subject ? e.capacity?.free(subject) ?? null : null;
  const waitlist = e.capacity?.waitlist ?? false;
  const places: ReactNode = free === null ? null : (
    <p
      className={`inline-flex min-h-11 items-center gap-2 rounded-2xl px-4 text-sm font-semibold ${free > 0 ? 'bg-accent text-foreground' : 'bg-destructive/10 text-destructive'}`}
      data-entry-places={free}
    >
      <IconTicket size={18} stroke={1.5} aria-hidden="true" />
      {free > 0
        ? (free === 1 ? tx('Noch 1 Platz frei') : tx`Noch ${free} Plätze frei`)
        : waitlist ? tx('Ausgebucht — Anmeldung auf die Warteliste') : tx('Ausgebucht')}
    </p>
  );

  const prog = page.lists.programmpunkte;
  const programme: ReactNode = prog && (prog.records.length > 0 || !prog.loaded || prog.error) ? (
    <section className="flex flex-col gap-3" data-page-list="programmpunkte">
      <h2 className="text-base font-semibold">{tx('Programm')}</h2>
      {prog.error ? (
        <p className="text-sm text-muted-foreground" role="alert">{tx('Das Programm konnte nicht geladen werden.')}</p>
      ) : !prog.loaded ? (
        <p className="text-sm text-muted-foreground">{tx('Programm wird geladen …')}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {prog.records.map(r => {
            const when = fieldText(r, 'beginn');
            const place = prog.text(r, 'spielort');
            const desc = fieldText(r, 'beschreibung');
            return (
              <li key={r.id} className="flex flex-col gap-1 p-4">
                <p className="font-semibold leading-snug">{prog.text(r, 'titel')}</p>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  {when ? <span className="inline-flex items-center gap-1"><IconClock size={15} stroke={1.5} aria-hidden="true" />{formatDateTime(when) || prog.text(r, 'beginn')}</span> : null}
                  {place ? <span className="inline-flex items-center gap-1"><IconMapPin size={15} stroke={1.5} aria-hidden="true" />{place}</span> : null}
                </p>
                {desc ? <p className="whitespace-pre-line text-sm text-[var(--text-subtle)]">{desc}</p> : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  ) : null;

  const blocks = e.displayBlocks;
  const programmePart: ReactNode = blocks.length > 0
    ? blocks.map((b, i) => (
      <CustomSlot key={b.contract.id} slot={`${SLUG}/${b.contract.id}`} contract={b.contract} fallback={i === 0 ? programme : null} />
    ))
    : programme;

  let body: ReactNode;
  if (e.uncertain && page.state !== 'sent') {
    body = (
      <div className="flex flex-col items-start gap-3" role="alert" data-entry-state="uncertain">
        <p className="text-sm">{e.uncertain}</p>
        <Button type="button" variant="outline" className="min-h-11 min-w-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'empty') {
    body = (
      <div className="flex flex-col items-start gap-3" data-entry-state="empty">
        <p className="text-sm text-muted-foreground">{tx('Für diese Veranstaltung ist gerade keine Anmeldung möglich. Schau später noch einmal vorbei.')}</p>
        <Button type="button" variant="outline" className="min-h-11 min-w-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'sent') {
    body = (
      <SuccessCard
        focusRef={thanksRef}
        tabIndex={-1}
        className="outline-none"
        role="status"
        heading={e.waiting ? tx('Danke — du stehst auf der Warteliste.') : tx('Danke — du bist angemeldet!')}
        headingProps={{ 'data-entry-waiting': e.waiting ? '' : undefined }}
        rows={[
          ...(subject ? [{ key: 'subject', label: tx('Veranstaltung'), value: fieldText(subject, 'titel') }] : []),
          ...e.sent.map(row => ({ key: row.key, label: row.label, value: row.value })),
        ]}
        rowsProps={{ 'data-entry-sent': '' }}
        actions={(
          <Button type="button" variant="outline" className="min-h-11 min-w-11" onClick={e.another} data-journey-again="">
            {tx('Weitere Person anmelden')}
          </Button>
        )}
      >
        {e.code ? (
          <p className="text-sm" data-entry-code="">
            {tx('Dein Kürzel')}: <span className="rounded-md bg-muted px-2 py-0.5 font-mono font-semibold tracking-widest">{e.code}</span>
          </p>
        ) : null}
      </SuccessCard>
    );
  } else if (e.wizard) {
    const W = e.wizard;
    const pickOpen = e.tried && !e.subject;
    const picker = e.needsPick ? (
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium" id="anmeldung-pick-label">{tx('Wähle eine Veranstaltung')}</p>
        <div
          role="radiogroup"
          aria-labelledby="anmeldung-pick-label"
          aria-required="true"
          aria-invalid={pickOpen || undefined}
          className={`flex flex-col gap-2 ${pickOpen ? 'rounded-2xl ring-2 ring-destructive/40 ring-offset-2 ring-offset-background' : ''}`}
          data-entry-subjects=""
        >
          {e.subjects.map(r => {
            const on = e.picked === r.id;
            const f = e.capacity?.free(r) ?? null;
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => e.pick(r.id)}
                className={`min-h-11 min-w-11 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${on ? 'border-primary bg-accent' : 'border-border bg-card hover:border-foreground/40'}`}
              >
                <span className="block font-semibold leading-snug">{fieldText(r, 'titel') || '—'}</span>
                {f !== null ? <span className="mt-1 block text-sm text-[var(--text-subtle)]">{f > 0 ? tx`Noch ${f} Plätze frei` : tx('Ausgebucht')}</span> : null}
              </button>
            );
          })}
        </div>
        {pickOpen ? <p role="alert" className="text-sm text-destructive">{tx('Bitte wähle zuerst eine Veranstaltung aus.')}</p> : null}
      </div>
    ) : null;

    const sendError = e.submit.error ? (
      <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p>
    ) : null;
    const blocked = e.blocked && !(e.needsPick && !e.subject) ? (
      <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p>
    ) : null;

    const stepFields = (keys: string[]): ReactNode => (
      <div className="grid gap-3 sm:grid-cols-2" data-entry-fields="">
        {keys.filter(k => e.fields.includes(k)).map(k => {
          const fb = e.fieldBlock(k);
          const kind = e.form.rules[k]?.kind;
          const drawn = <Bound key={k} form={e.form} name={k} className={kind === 'textarea' ? 'sm:col-span-2' : undefined} rows={3} />;
          return fb
            ? <div key={k} className="sm:col-span-2"><CustomSlot slot={`${SLUG}/${fb.id}`} contract={fb} fallback={drawn} /></div>
            : drawn;
        })}
      </div>
    );

    body = (
      <div className="flex flex-col gap-6">
        <IntentWizardShell currentStep={W.step} onStepChange={W.go} forms={[e.form]} draftKey={W.draftKey} back={false} surface="plain"
          answers={e.needsPick && e.subject ? [{ key: 'subject', label: tx('Veranstaltung'), value: fieldText(e.subject, 'titel'), step: W.pickStep }] : undefined}>
          {W.steps.map((keys, i) => {
            const n = i + 1;
            const lastInput = n === W.steps.length && !W.review;
            return (
              <WizardStep key={`step-${n}`} label={W.steps.length === 1 ? tx('Deine Angaben') : tx`Schritt ${n}`}>
                <form
                  noValidate
                  className="flex flex-col gap-4"
                  data-entry-state="form"
                  data-entry-step={n}
                  onSubmit={ev => {
                    if (lastInput) { void e.send(ev); return; }
                    ev.preventDefault();
                    ev.currentTarget.querySelector<HTMLButtonElement>('[data-journey-next]')?.click();
                  }}
                >
                  {n === W.pickStep ? picker : null}
                  {stepFields(keys)}
                  {lastInput ? (
                    <>
                      {blocked}
                      {sendError}
                      <Button type="submit" disabled={e.submit.submitting} className="min-h-11 min-w-11 w-full sm:w-auto" data-journey-confirm="">
                        {e.submit.submitting ? tx('Wird gesendet …') : tx('Anmelden')}
                      </Button>
                    </>
                  ) : (
                    <StepNav onNext={W.check} nextStepLabel={n === W.steps.length ? tx('Prüfen') : undefined} />
                  )}
                </form>
              </WizardStep>
            );
          })}
          {W.review ? (
            <WizardStep key="review" label={tx('Prüfen')}>
              <div className="flex flex-col gap-4">
                <SummaryStep
                  forms={[e.form]}
                  submit={e.submit}
                  variants={[{ id: 'send', label: tx('Verbindlich anmelden'), confirm: () => e.send() }]}
                  items={e.subject ? [{ key: 'subject', label: tx('Veranstaltung'), value: fieldText(e.subject, 'titel'), ...(e.needsPick ? { step: W.pickStep } : {}) }] : []}
                />
                {blocked}
                {sendError}
              </div>
            </WizardStep>
          ) : null}
        </IntentWizardShell>
      </div>
    );
  } else {
    body = null;
  }

  return (
    <PublicShell
      title={page.heading}
      description={page.lead || undefined}
      head="invitation"
      facts={page.facts.filter(f => f.key !== 'beschreibung' && f.key !== 'maximale_plaetze')}
    >
      <div className="flex flex-col gap-6">
        {page.state !== 'sent' && page.fact('beschreibung') ? (
          <p className="whitespace-pre-line text-sm text-[var(--text-subtle)]">{page.fact('beschreibung')}</p>
        ) : null}
        {page.state !== 'sent' ? places : null}
        {page.state !== 'sent' ? programmePart : null}
        {body}
        {page.state === 'sent' ? programmePart : null}
      </div>
    </PublicShell>
  );
}
