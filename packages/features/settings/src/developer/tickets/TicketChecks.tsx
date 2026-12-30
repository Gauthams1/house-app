import type { ReactElement } from 'react';
import { Button, ChoiceGroup, ConfirmAction, Textarea } from '@house/ui';
import { PlateSection } from '../../layout/Result';
import { Hint } from '../../layout/Section';
import { useSettingsServices } from '../../services/SettingsServices';
import type { Ticket } from './schema';
import { useVerification } from './useVerification';
import type { VerificationState } from './useVerification';
import { unchecked } from './verification';
import type { ManualCheck } from './verification';
const outcomes: { id: ManualCheck['outcome']; label: string }[] = [
  { id: 'not-run', label: 'Not run' },
  { id: 'passed', label: 'Passed' },
  { id: 'failed', label: 'Failed' },
];
/** What has to work, with your own result beside each scenario. */
export function TicketChecks({ ticket }: { ticket: Ticket }): ReactElement {
  const state = useVerification(ticket);
  const { record, error, blocked, change } = state;
  return (
    <>
      <PlateSection title="Acceptance scenarios">
        {ticket.acceptanceCriteria.map((criterion) => (
          <Scenario
            key={criterion.id}
            criterion={criterion}
            check={record.checks[criterion.id] ?? unchecked}
            disabled={blocked}
            change={(check): void => {
              change(criterion.id, { ...check, updatedAt: new Date().toISOString() });
            }}
          />
        ))}
      </PlateSection>
      <PlateSection title="Verification">
        {error && (
          <p className="settings-error" role="alert">
            {error}
          </p>
        )}
        <Actions ticket={ticket} state={state} />
        <Hint>
          Your manual results are saved on this device. They do not run automated tests or
          close the source ticket.
        </Hint>
      </PlateSection>
    </>
  );
}
interface ScenarioProps {
  criterion: { id: string; description: string };
  check: ManualCheck;
  disabled: boolean;
  change: (check: ManualCheck) => void;
}
function Scenario({ criterion, check, disabled, change }: ScenarioProps): ReactElement {
  return (
    <fieldset
      className="ticket-scenario"
      disabled={disabled}
      aria-describedby={criterion.id}
      aria-label={criterion.id}
    >
      <p id={criterion.id}>{criterion.description}</p>
      <ChoiceGroup
        label="Your result"
        value={check.outcome}
        options={outcomes}
        change={(outcome): void => {
          change({ ...check, outcome });
        }}
      />
      <label className="settings-field">
        <span>Your notes</span>
        <Textarea
          rows={2}
          value={check.notes}
          maxLength={4000}
          placeholder="Environment, steps, observed result, screenshot or test reference"
          onChange={(event): void => {
            change({ ...check, notes: event.target.value });
          }}
        />
      </label>
    </fieldset>
  );
}
interface ActionsProps {
  ticket: Ticket;
  state: VerificationState;
}
function Actions({ ticket, state }: ActionsProps): ReactElement {
  const { download } = useSettingsServices();
  const { record, original, blocked, reset } = state;
  function save(name: string, text: string): void {
    void download(`${ticket.id}-${name}.json`, text, 'application/json');
  }
  return (
    <div className="settings-line">
      {blocked && original && (
        <Button
          type="button"
          onClick={(): void => {
            save('saved-notes', original);
          }}
        >
          Export saved notes
        </Button>
      )}
      <Button
        type="button"
        onClick={(): void => {
          const results = { schemaVersion: 1, ticket, verification: record };
          save('verification', JSON.stringify(results, null, 2));
        }}
      >
        Export ticket & results
      </Button>
      <ConfirmAction
        destructive
        label="Clear local checks"
        message={`This deletes your manual results for ${ticket.id}. The source ticket stays unchanged.`}
        accept={reset}
      />
    </div>
  );
}
