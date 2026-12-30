import { useState } from 'react';
import type { ReactElement } from 'react';
import { FilterSelect, SearchField } from '../../fields/Filters';
import { Page } from '../../layout/Page';
import { ResultList } from '../../layout/ResultList';
import { NoMatches } from '../../layout/Result';
import { Section } from '../../layout/Section';
import {
  filterTickets,
  plainWords,
  statusNames,
  ticketAreas,
  ticketName,
  tickets,
} from './ticket-list';
import type { TicketFilter } from './ticket-list';
import { TicketResult } from './TicketResult';
/** The backlog of Home itself, with a place for what you tried by hand. */
export default function TicketsPage(): ReactElement {
  const [filter, setFilter] = useState<TicketFilter>({
    text: '',
    area: '',
    status: 'active',
  });
  const [picked, setPicked] = useState('');
  const found = filterTickets(tickets, filter);
  const shown = found.find((ticket) => ticket.id === picked) ?? found[0];
  return (
    <Page
      id="developer-tickets"
      result={shown ? <TicketResult key={shown.id} ticket={shown} /> : <NoMatches />}
    >
      <Section>
        <TicketFilters filter={filter} change={setFilter} />
        <p className="settings-hint" role="status">
          {found.length} of {tickets.length} tickets
        </p>
        <ResultList label="Tickets" items={found} chosen={shown?.id} choose={setPicked}>
          {(ticket) => (
            <>
              <small>{ticket.id}</small>
              <b>{ticketName(ticket)}</b>
              <small>{statusNames[ticket.status]}</small>
            </>
          )}
        </ResultList>
      </Section>
    </Page>
  );
}
interface FilterProps {
  filter: TicketFilter;
  change: (filter: TicketFilter) => void;
}
function TicketFilters({ filter, change }: FilterProps): ReactElement {
  return (
    <>
      <SearchField
        label="Search tickets"
        value={filter.text}
        change={(text): void => {
          change({ ...filter, text });
        }}
      />
      <div className="settings-two">
        <FilterSelect
          label="Category"
          all="All categories"
          options={ticketAreas.map((area) => [area, plainWords(area)])}
          value={filter.area}
          change={(area): void => {
            change({ ...filter, area });
          }}
        />
        <FilterSelect
          label="Status"
          options={[
            ['active', 'Active work'],
            ['all', 'All'],
            ...Object.entries(statusNames),
          ]}
          value={filter.status}
          change={(status): void => {
            change({ ...filter, status: status as TicketFilter['status'] });
          }}
        />
      </div>
    </>
  );
}
