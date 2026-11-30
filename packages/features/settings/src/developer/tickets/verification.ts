import { z } from 'zod';
import type { Ticket } from './schema';
export const manualCheckSchema = z
  .object({
    outcome: z.enum(['not-run', 'passed', 'failed']),
    notes: z.string().max(4000),
    updatedAt: z.iso.datetime(),
  })
  .strict();
const verificationSchema = z
  .object({
    schemaVersion: z.literal(1),
    ticketId: z.string(),
    ticketRevision: z.string(),
    checks: z.record(z.string(), manualCheckSchema),
  })
  .strict();
export type ManualCheck = z.infer<typeof manualCheckSchema>;
export type Verification = z.infer<typeof verificationSchema>;
export const unchecked: ManualCheck = {
  outcome: 'not-run',
  notes: '',
  updatedAt: '1970-01-01T00:00:00.000Z',
};
export function verificationRevision(ticket: Ticket): string {
  return JSON.stringify([ticket.status, ticket.audit, ticket.acceptanceCriteria]);
}
export function emptyVerification(ticket: Ticket): Verification {
  return {
    schemaVersion: 1,
    ticketId: ticket.id,
    ticketRevision: verificationRevision(ticket),
    checks: {},
  };
}
export function parseVerification(value: unknown, ticket: Ticket): Verification {
  const record = verificationSchema.parse(value);
  if (
    record.ticketId !== ticket.id ||
    record.ticketRevision !== verificationRevision(ticket)
  )
    throw new Error(
      'These notes belong to an older ticket. Export or clear them before recording new checks.',
    );
  const ids = new Set(ticket.acceptanceCriteria.map((c) => c.id));
  if (Object.keys(record.checks).some((id) => !ids.has(id)))
    throw new Error('Unknown acceptance criterion');
  return record;
}
export function readVerification(ticket: Ticket): Verification {
  const text = localStorage.getItem(`house-ticket-checks-v1:${ticket.id}`);
  return text
    ? parseVerification(JSON.parse(text) as unknown, ticket)
    : emptyVerification(ticket);
}
export function saveVerification(ticket: Ticket, record: Verification): void {
  localStorage.setItem(
    `house-ticket-checks-v1:${ticket.id}`,
    JSON.stringify(parseVerification(record, ticket)),
  );
}
