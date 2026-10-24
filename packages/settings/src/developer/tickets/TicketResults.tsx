import type { ReactElement } from 'react';
import { Button, NativeSelect } from '@house/ui';
import type { Ticket } from './schema';
import type { TicketFilter } from './filter';
import { ticketStatuses } from './filter';
export function TicketStatusFilter({
  count,
  total,
  filter,
  change,
}: {
  count: number;
  total: number;
  filter: TicketFilter;
  change: (filter: TicketFilter) => void;
}): ReactElement {
  return (
    <div className="developer-toolbar">
      <p role="status">
        {count} of {total} tickets
      </p>
      <label>
        Status
        <NativeSelect
          value={filter.status}
          onChange={(e): void => {
            change({ ...filter, status: e.target.value });
          }}
        >
          {ticketStatuses.map((status) => (
            <option value={status} key={status}>
              {status === 'active' ? 'Active work' : status}
            </option>
          ))}
        </NativeSelect>
      </label>
    </div>
  );
}
export function TicketResults({
  tickets,
  selected,
  select,
}: {
  tickets: Ticket[];
  selected: string;
  select: (id: string) => void;
}): ReactElement {
  return (
    <nav className="developer-list" aria-label="Ticket results">
      {tickets.map((item) => (
        <Button
          variant="ghost"
          key={item.id}
          type="button"
          aria-current={selected === item.id ? 'true' : undefined}
          onClick={(): void => {
            select(item.id);
          }}
        >
          <strong>{item.id}</strong>
          <span>{item.title.replace(/^.*? — /, '')}</span>
          <small>{item.status}</small>
        </Button>
      ))}
    </nav>
  );
}
