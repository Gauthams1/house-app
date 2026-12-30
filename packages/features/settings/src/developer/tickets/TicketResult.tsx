import type { ReactElement } from 'react';
import { Disclosure } from '@house/ui';
import { Facts, Plate, PlateSection, Result } from '../../layout/Result';
import { Hint } from '../../layout/Section';
import type { Ticket } from './schema';
import { plainWords, statusNames, ticketName } from './ticket-list';
import { TicketChecks } from './TicketChecks';
const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' });
/** One ticket: what it needs, what has to work, and what you saw when you tried it. */
export function TicketResult({ ticket }: { ticket: Ticket }): ReactElement {
  const { audit, dependencies } = ticket;
  return (
    <Result title={ticket.id} note={statusNames[ticket.status]}>
      <Plate>
        <PlateSection title={ticketName(ticket)}>
          <Facts
            facts={[
              ['Area', plainWords(ticket.area)],
              ['Priority', plainWords(ticket.priority)],
              ['Needs', dependencies.join(' ') || 'None'],
            ]}
          />
        </PlateSection>
        {audit && (
          <PlateSection title="Latest audit">
            <p>{audit.reason}</p>
            <Hint>{day.format(new Date(audit.date))}</Hint>
          </PlateSection>
        )}
        <TicketChecks ticket={ticket} />
        <Source ticket={ticket} />
      </Plate>
    </Result>
  );
}
function Source({ ticket: { sections, source } }: { ticket: Ticket }): ReactElement {
  return (
    <Disclosure
      summary="Full scope, design references & historical evidence"
      className="ticket-source"
    >
      {sections.map(({ heading, text }, index) => (
        <PlateSection key={index} title={heading.replace(/^#+\s*/, '')}>
          <p>{text.trim()}</p>
        </PlateSection>
      ))}
      {source && (
        <Hint>
          Migrated from: {source.previousPath} · preserved SHA-256 {source.sha256}
        </Hint>
      )}
    </Disclosure>
  );
}
