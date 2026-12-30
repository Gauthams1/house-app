import { parseTicketCatalog } from './schema';
import type { Ticket } from './schema';
const documents = import.meta.glob('../../../../../../docs/tickets/**/*.json', {
  eager: true,
  import: 'default',
});
export const tickets = parseTicketCatalog(Object.values(documents));
export const ticketAreas = [...new Set(tickets.map((t) => t.area))].sort();
export const statusNames: Record<Ticket['status'], string> = {
  partial: 'Partly done',
  planned: 'Planned',
  verification: 'In testing',
  retired: 'Retired',
  parent: 'Parent',
  deferred: 'Deferred',
  completed: 'Completed',
};
export interface TicketFilter {
  text: string;
  /** One area, or nothing for all. */
  area: string;
  status: Ticket['status'] | 'active' | 'all';
}
const settled: Ticket['status'][] = ['retired', 'parent', 'deferred', 'completed'];
export function filterTickets(from: Ticket[], filter: TicketFilter): Ticket[] {
  const words = filter.text.trim().toLowerCase();
  return from.filter(
    (ticket) =>
      hasStatus(ticket, filter.status) &&
      (!filter.area || ticket.area === filter.area) &&
      searchText(ticket).includes(words),
  );
}
function hasStatus(ticket: Ticket, status: TicketFilter['status']): boolean {
  if (status === 'all') return true;
  if (status === 'active') return !settled.includes(ticket.status);
  return ticket.status === status;
}
const searchText = ({ id, title, audit, acceptanceCriteria }: Ticket): string =>
  [id, title, ticketName({ id, title }), audit?.reason, ...acceptanceCriteria.map(textOf)]
    .join(' ')
    .toLowerCase();
const textOf = (criterion: { description: string }): string => criterion.description;
/** The title without the id, which always stands beside it. */
export function ticketName({ id, title }: Pick<Ticket, 'id' | 'title'>): string {
  const name = title.startsWith(id) ? title.slice(id.length) : title;
  const rest = name.replace(/^[\s—-]+/, '');
  return plainWords(rest.includes(' ') ? rest : rest.replaceAll('-', ' '));
}
const spelled: Record<string, string> = { mcp: 'MCP', macos: 'macOS' };
/** `macos release` as people write it: macOS release. */
export function plainWords(text: string): string {
  const [first = '', ...others] = text.split(' ').map((word) => spelled[word] ?? word);
  const start =
    first === 'macOS' ? first : first.charAt(0).toUpperCase() + first.slice(1);
  return [start, ...others].join(' ');
}
