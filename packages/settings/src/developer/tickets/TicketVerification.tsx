import { StatusMessage } from '@house/ui';
import type { ReactElement } from 'react';
import type { Ticket } from './schema';
import { useVerification } from './useVerification';
import { unchecked } from './verification';
import { VerificationActions } from './VerificationActions';
import { AcceptanceCheck } from './AcceptanceCheck';
export function TicketVerification({ ticket }: { ticket: Ticket }): ReactElement {
  const { record, error, blocked, original, change, reset } = useVerification(ticket);
  return (
    <section aria-label="Manual ticket verification">
      <h3>Acceptance checks</h3>
      <p className="developer-muted">
        Your manual results are saved on this device. They do not run automated tests or
        close the source ticket.
      </p>
      {error && <StatusMessage error>{error}</StatusMessage>}
      <fieldset disabled={blocked} className="component-example">
        {ticket.acceptanceCriteria.map((criterion) => (
          <AcceptanceCheck
            key={criterion.id}
            criterion={criterion}
            check={record.checks[criterion.id] ?? unchecked}
            change={(check): void => {
              change(criterion.id, check);
            }}
          />
        ))}
      </fieldset>
      <VerificationActions
        ticket={ticket}
        record={record}
        blocked={blocked}
        original={original}
        reset={reset}
      />
    </section>
  );
}
