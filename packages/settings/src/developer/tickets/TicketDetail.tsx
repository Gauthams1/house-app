import { Badge, Disclosure } from '@house/ui';
import type { ReactElement } from 'react';
import type { Ticket } from './schema';
import { TicketVerification } from './TicketVerification';
export function TicketDetail({ ticket }: { ticket: Ticket }): ReactElement {
  return (
    <article className="developer-detail" aria-label={`${ticket.id} details`}>
      <header>
        <small className="eyebrow">
          {ticket.area} / {ticket.id}
        </small>
        <h2>{ticket.title}</h2>
        <div className="developer-actions">
          <Badge variant="outline">{ticket.status}</Badge>
          <Badge variant="secondary">{ticket.priority} priority</Badge>
        </div>
      </header>
      {ticket.audit && (
        <section className="developer-callout">
          <h3>Latest audit · {ticket.audit.date}</h3>
          <p>{ticket.audit.reason}</p>
        </section>
      )}
      {ticket.dependencies.length > 0 && (
        <p>
          <strong>Dependencies:</strong> {ticket.dependencies.join('; ')}
        </p>
      )}
      <TicketVerification key={ticket.id} ticket={ticket} />
      <Disclosure summary="Full scope, design references & historical evidence">
        {ticket.sections.map((section, i) => (
          <section key={i} className="developer-source">
            <h3>{section.heading.replace(/^#+\s*/, '')}</h3>
            <p>{section.text}</p>
          </section>
        ))}
        {ticket.source && (
          <small>
            Migrated from: {ticket.source.previousPath} · preserved SHA-256{' '}
            {ticket.source.sha256}
          </small>
        )}
      </Disclosure>
    </article>
  );
}
