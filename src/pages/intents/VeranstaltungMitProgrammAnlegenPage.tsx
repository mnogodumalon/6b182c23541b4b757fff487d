/**
 * Veranstaltung mit Programm anlegen — 3-Schritt-Wizard.
 * Steps: 1) Veranstaltung erfassen → 2) Programmpunkte (Beginn, Titel, Spielort) erfassen → 3) Prüfen & anlegen.
 * Reads: spielorte. Writes: veranstaltungen, programmpunkte (mehrere pro Durchlauf, über flow.submit).
 * Composes: IntentWizardShell, WizardStep, Bound, Field, ListEntries, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { Bound } from '@/components/blocks/Bound';
import { Field } from '@/components/blocks/Field';
import { ListEntries } from '@/components/blocks/ListEntries';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText } from '@/lib/journey';
import { useVeranstaltungMitProgrammAnlegenFlow } from '@/lib/journey/flows/VeranstaltungMitProgrammAnlegen';
import { tx } from '@/i18n';

export default function VeranstaltungMitProgrammAnlegenPage() {
  const [step, setStep] = useState(1);
  const flow = useVeranstaltungMitProgrammAnlegenFlow({
    steps: {
      titel: 1, sparte: 1, datum: 1, veranstalter: 1, maximale_plaetze: 1, beschreibung: 1,
      beginn: 2, spielort: 2,
    },
    items: {
      spielort: r => ({
        id: r.id,
        title: fieldText(r, 'bezeichnung'),
        subtitle: fieldText(r, 'stadt'),
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Veranstaltung mit Programm anlegen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine neue Veranstaltung samt Programmpunkten in einem Zug erfassen.'),
        needs: [tx('Titel, Sparte und Datum'), tx('Uhrzeiten, Titel und Spielorte der Programmpunkte')],
      }}
    >
      <WizardStep label={tx('Veranstaltung')} description={tx('Worum geht es, wann und mit wie vielen Plätzen?')}>
        <div className="space-y-4">
          <Bound form={flow.forms.veranstaltungen} name="titel" />
          <Bound form={flow.forms.veranstaltungen} name="sparte" />
          <Bound form={flow.forms.veranstaltungen} name="datum" />
          <Bound form={flow.forms.veranstaltungen} name="veranstalter" />
          <Bound form={flow.forms.veranstaltungen} name="maximale_plaetze" />
          <Bound form={flow.forms.veranstaltungen} name="beschreibung" rows={3} />
          <StepNav hideBack onNext={() => flow.validateStep(1)} nextStepLabel={tx('Programm')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Programm')} description={tx('Füge die Programmpunkte nacheinander hinzu — mindestens einen.')}>
        <div className="space-y-4">
          <ListEntries list={flow.lists.programmpunkte}>
            <Bound form={flow.forms.programmpunkte} name="beginn" />
            <Bound form={flow.forms.programmpunkte} name="titel" />
            <Field form={flow.forms.programmpunkte} name="spielort">
              <EntitySelectStep
                {...flow.picks.spielort.select}
                {...flow.pick('spielort')}
                searchPlaceholder={tx('Spielort suchen …')}
              />
            </Field>
            <Bound form={flow.forms.programmpunkte} name="beschreibung" rows={2} />
          </ListEntries>
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Die Veranstaltung wird angelegt und alle Programmpunkte werden ihr zugeordnet.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Anmeldung erfassen'), href: '#/intents/anmeldung-erfassen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
