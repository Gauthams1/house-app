import { z } from 'zod';
import type { Ticket } from './schema';
const manualCheckSchema = z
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
function verificationRevision(ticket: Ticket): string {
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
class OlderTicket extends Error {
  override message =
    'These notes belong to an older ticket. Export or clear them before recording new checks.';
}
export function parseVerification(value: unknown, ticket: Ticket): Verification {
  const record = verificationSchema.parse(value);
  if (
    record.ticketId !== ticket.id ||
    record.ticketRevision !== verificationRevision(ticket)
  )
    throw new OlderTicket();
  const ids = new Set(ticket.acceptanceCriteria.map((c) => c.id));
  if (Object.keys(record.checks).some((id) => !ids.has(id)))
    throw new Error('Unknown acceptance criterion');
  return record;
}
const keyOf = (ticket: Ticket): string => `house-ticket-checks-v1:${ticket.id}`;
export interface StoredChecks {
  record: Verification;
  /** Why the notes cannot be used, or were not saved. */
  error: string;
  /** What is saved cannot be used, so nothing may be written over it. */
  blocked: boolean;
  /** The saved text as it is. */
  original: string;
}
/** Your notes on this device, or why they cannot be used. */
export function readVerification(ticket: Ticket): StoredChecks {
  const none = { record: emptyVerification(ticket), error: '', blocked: false };
  let original = '';
  try {
    original = localStorage.getItem(keyOf(ticket)) ?? '';
    if (!original) return { ...none, original };
    const record = parseVerification(JSON.parse(original) as unknown, ticket);
    return { ...none, record, original };
  } catch (reason) {
    return { ...none, original, blocked: true, error: whyNot(reason, original) };
  }
}
function whyNot(reason: unknown, original: string): string {
  if (reason instanceof OlderTicket) return reason.message;
  if (!original) return 'Device storage is unavailable.';
  return 'The saved notes cannot be read. Export or clear them before recording new checks.';
}
export function saveVerification(ticket: Ticket, record: Verification): void {
  const text = JSON.stringify(parseVerification(record, ticket));
  localStorage.setItem(keyOf(ticket), text);
}
export function clearVerification(ticket: Ticket): StoredChecks {
  localStorage.removeItem(keyOf(ticket));
  return readVerification(ticket);
}
