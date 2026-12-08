/**
 * Anmeldung erfassen — 4-Schritt-Wizard.
 * Steps: 1) Veranstaltung wählen → 2) Name, E-Mail und Anzahl Personen → 3) Bemerkung → 4) Prüfen & anlegen.
 * Reads: veranstaltungen (Auswahl, maximale_plaetze), anmeldungen (Plätze-Prüfung vor dem Schreiben).
 * Writes: anmeldungen (via useAnmeldungErfassenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldLookup, fieldNumber, refFilter } from '@/lib/journey';
import { useAnmeldungErfassenFlow } from '@/lib/journey/flows/AnmeldungErfassen';
import { tx } from '@/i18n';

export default function AnmeldungErfassenPage() {
  const [step, setStep] = useState(1);
  // The check runs at submit time; it reads the current form values through this holder.
  const [holder] = useState<{ eventId: string | null; persons: number }>({ eventId: null, persons: 0 });

  const flow = useAnmeldungErfassenFlow({
    steps: { veranstaltung: 1, vorname: 2, nachname: 2, email: 2, anzahl_personen: 2, bemerkung: 3 },
    items: {
      veranstaltung: v => ({
        id: v.id,
        title: fieldText(v, 'titel'),
        subtitle: [fieldDate(v, 'datum'), fieldLookup(v, 'sparte')?.label].filter(Boolean).join(' · '),
      }),
    },
    check: async ({ port }) => {
      const eventId = holder.eventId;
      if (!eventId) return null;
      const event = await port.get('veranstaltungen', eventId);
      const max = event ? fieldNumber(event, 'maximale_plaetze') : null;
      if (max == null) return null;
      const taken = await port.list('anmeldungen', { filter: refFilter('veranstaltung', eventId), limit: 1000 });
      const used = taken.reduce((sum, a) => sum + (fieldNumber(a, 'anzahl_personen') ?? 0), 0);
      return holder.persons > max - used ? tx('Für diese Veranstaltung sind nicht genug Plätze frei.') : null;
    },
  });

  const form = flow.forms.anmeldungen;
  const eventId = (form.get('veranstaltung') as string | undefined) ?? null;
  holder.eventId = eventId;
  holder.persons = Number(form.get('anzahl_personen') ?? 0) || 0;
  const picked = eventId ? flow.picks.veranstaltung.recordOf(eventId) : undefined;
  const maxPlaces = picked ? fieldNumber(picked, 'maximale_plaetze') : null;

  return (
    <IntentWizardShell
      title={tx('Anmeldung erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine telefonische oder schriftliche Anmeldung für eine Veranstaltung festhalten.'),
        needs: [tx('Name und E-Mail der Person'), tx('Anzahl der Personen')],
      }}
    >
      <WizardStep label={tx('Veranstaltung')} description={tx('Für welche Veranstaltung möchte sich die Person anmelden?')}>
        <EntitySelectStep
          {...flow.picks.veranstaltung.select}
          {...flow.pick('veranstaltung')}
          searchPlaceholder={tx('Titel der Veranstaltung …')}
        />
      </WizardStep>

      <WizardStep label={tx('Angaben')} description={tx('Wer meldet sich an, und mit wie vielen Personen?')} needs={['veranstaltung']}>
        <div className="space-y-4">
          {picked && (
            <div className="rounded-xl border border-border bg-muted p-3 text-sm">
              <span className="font-medium">{fieldText(picked, 'titel')}</span>
              {maxPlaces != null && (
                <span className="text-muted-foreground">{tx` — maximal ${maxPlaces} Plätze`}</span>
              )}
            </div>
          )}
          <Bound form={form} name="vorname" />
          <Bound form={form} name="nachname" />
          <Bound form={form} name="email" />
          <Bound form={form} name="anzahl_personen" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Bemerkung')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Bemerkung')} description={tx('Gibt es etwas, das du zur Anmeldung festhalten möchtest?')} needs={['veranstaltung']}>
        <div className="space-y-4">
          <Bound form={form} name="bemerkung" rows={4} hint={tx('Optional')} />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Die Anmeldung wird angelegt, sobald die freien Plätze geprüft sind.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Veranstaltung mit Programm anlegen'), href: '#/intents/veranstaltung-mit-programm-anlegen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
