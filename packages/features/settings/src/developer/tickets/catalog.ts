import { parseTicketCatalog } from './schema';
const documents = import.meta.glob('../../../../../../docs/tickets/**/*.json', {
  eager: true,
  import: 'default',
});
export const tickets = parseTicketCatalog(Object.values(documents));
export const ticketAreas = [...new Set(tickets.map((t) => t.area))].sort();
