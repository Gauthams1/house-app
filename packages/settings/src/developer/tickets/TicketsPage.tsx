import { useState } from 'react';
import type { ReactElement } from 'react';
import { EmptyState } from '@house/ui';
import { tickets, ticketAreas } from './catalog';
import { filterTickets } from './filter';
import { CatalogFilters } from '../shared/CatalogFilters';
import { TicketStatusFilter, TicketResults } from './TicketResults';
import { TicketDetail } from './TicketDetail';
export default function TicketsPage(): ReactElement {
  const [filter, setFilter] = useState({ query: '', group: 'all', status: 'active' });
  const [selected, select] = useState('');
  const visible = filterTickets(tickets, filter);
  const ticket = visible.find((t) => t.id === selected) ?? visible[0];
  return (
    <>
      <CatalogFilters
        label="tickets"
        filter={filter}
        groups={ticketAreas}
        change={(next): void => {
          setFilter({ ...filter, ...next });
        }}
      />
      <TicketStatusFilter
        count={visible.length}
        total={tickets.length}
        filter={filter}
        change={setFilter}
      />
      <div className="developer-browser">
        <TicketResults tickets={visible} selected={ticket?.id ?? ''} select={select} />
        {ticket ? (
          <TicketDetail key={ticket.id} ticket={ticket} />
        ) : (
          <EmptyState>
            No tickets match these filters. Try another search or status.
          </EmptyState>
        )}
      </div>
    </>
  );
}
