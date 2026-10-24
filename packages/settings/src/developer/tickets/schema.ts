import { z } from 'zod';
const text = z.string().min(1).max(100000);
export const ticketSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: z.string().regex(/^[A-Za-z0-9-]+$/),
    title: text,
    status: z.enum([
      'planned',
      'partial',
      'verification',
      'retired',
      'parent',
      'deferred',
      'completed',
    ]),
    priority: z.enum(['high', 'normal', 'untriaged']),
    area: z.string().min(1).max(80),
    dependencies: z.array(text).max(100),
    acceptanceCriteria: z
      .array(z.object({ id: text, description: text }).strict())
      .min(1)
      .max(100),
    audit: z
      .object({
        date: z.iso.date(),
        disposition: z.enum(['keep', 'acceptance', 'retire', 'parent', 'defer']),
        reason: text,
        evidence: z.array(text),
      })
      .strict()
      .optional(),
    source: z
      .object({ previousPath: text, sha256: z.string().regex(/^[a-f0-9]{64}$/) })
      .strict()
      .optional(),
    sections: z
      .array(z.object({ heading: z.string(), text: z.string() }).strict())
      .max(100)
      .default([]),
  })
  .strict();
export type Ticket = z.infer<typeof ticketSchema>;
export function parseTicketCatalog(values: unknown[]): Ticket[] {
  const tickets = values.map((value) => ticketSchema.parse(value));
  if (new Set(tickets.map((t) => t.id)).size !== tickets.length)
    throw new Error('Duplicate ticket IDs');
  for (const ticket of tickets) assertCriteria(ticket);
  return tickets.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}
function assertCriteria(ticket: Ticket): void {
  if (
    new Set(ticket.acceptanceCriteria.map((c) => c.id)).size !==
    ticket.acceptanceCriteria.length
  )
    throw new Error(`Duplicate acceptance criteria in ${ticket.id}`);
}
