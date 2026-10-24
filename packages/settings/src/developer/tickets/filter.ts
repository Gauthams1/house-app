import type { Ticket } from './schema';
export interface TicketFilter {
  query: string;
  group: string;
  status: string;
}
export const ticketStatuses = [
  'active',
  'all',
  'planned',
  'partial',
  'verification',
  'retired',
  'parent',
  'deferred',
  'completed',
];
export function filterTickets(tickets: Ticket[], filter: TicketFilter): Ticket[] {
  const query = filter.query.trim().toLowerCase();
  return tickets.filter((ticket) => matches(ticket, filter, query));
}
function matches(ticket: Ticket, filter: TicketFilter, query: string): boolean {
  return (
    matchesStatus(ticket, filter.status) &&
    (filter.group === 'all' || ticket.area === filter.group) &&
    `${ticket.id} ${ticket.title} ${ticket.audit?.reason ?? ''} ${ticket.acceptanceCriteria.map((c) => c.description).join(' ')}`
      .toLowerCase()
      .includes(query)
  );
}
function matchesStatus(ticket: Ticket, status: string): boolean {
  if (status === 'all') return true;
  if (status === 'active')
    return !['retired', 'parent', 'deferred', 'completed'].includes(ticket.status);
  return ticket.status === status;
}
