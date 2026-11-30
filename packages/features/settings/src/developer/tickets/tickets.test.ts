import { afterEach, expect, it, vi } from 'vitest';
import { tickets } from './catalog';
import { parseTicketCatalog, ticketSchema } from './schema';
import { filterTickets } from './filter';
import {
  emptyVerification,
  parseVerification,
  saveVerification,
  readVerification,
} from './verification';
function ticket(): (typeof tickets)[number] {
  return ticketSchema.parse({
    schemaVersion: 1,
    id: 'TEST01',
    title: 'Test a field',
    status: 'partial',
    priority: 'normal',
    area: 'product',
    dependencies: [],
    acceptanceCriteria: [
      { id: 'TEST01-AC01', description: 'Verify VoiceOver and focus.' },
    ],
  });
}
afterEach(() => {
  vi.unstubAllGlobals();
});
it('validates the current catalog without requiring deleted/completed tickets to return', () => {
  expect(tickets.length).toBeGreaterThan(0);
  expect(parseTicketCatalog(tickets)).toEqual(tickets);
  expect(ticket().source).toBeUndefined();
});
it('rejects duplicate IDs, malformed tickets and duplicate criterion IDs', () => {
  expect(() => parseTicketCatalog([ticket(), ticket()])).toThrow('Duplicate');
  expect(ticketSchema.safeParse({ ...ticket(), status: 'complete' }).success).toBe(false);
  const criterion = ticket().acceptanceCriteria[0];
  expect(() =>
    parseTicketCatalog([{ ...ticket(), acceptanceCriteria: [criterion, criterion] }]),
  ).toThrow('Duplicate');
});
it('filters by category, status, ID and acceptance text and excludes retired work', () => {
  const retired = { ...ticket(), id: 'OLD01', status: 'retired' } as const;
  const data = [ticket(), retired];
  expect(
    filterTickets(data, { query: 'TEST01', group: 'product', status: 'partial' }).map(
      (t) => t.id,
    ),
  ).toEqual(['TEST01']);
  expect(
    filterTickets(data, { query: 'VoiceOver', group: 'all', status: 'active' }),
  ).toHaveLength(1);
  expect(
    filterTickets(data, { query: 'no-such-ticket', group: 'all', status: 'all' }),
  ).toEqual([]);
});
it('roundtrips local manual results and rejects stale or cross-ticket evidence', () => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key),
    setItem: (key: string, value: string) => data.set(key, value),
  });
  const record = emptyVerification(ticket());
  saveVerification(ticket(), record);
  expect(readVerification(ticket())).toEqual(record);
  expect(() => parseVerification({ ...record, ticketId: 'OTHER' }, ticket())).toThrow(
    'older',
  );
  expect(() => parseVerification(record, { ...ticket(), status: 'planned' })).toThrow(
    'older',
  );
});
it('rejects forged criteria/outcomes and reports storage failure', () => {
  const record = emptyVerification(ticket());
  const check = {
    outcome: 'passed',
    notes: 'Observed',
    updatedAt: new Date().toISOString(),
  };
  expect(() =>
    parseVerification({ ...record, checks: { unknown: check } }, ticket()),
  ).toThrow('Unknown');
  expect(() =>
    parseVerification(
      { ...record, checks: { 'TEST01-AC01': { ...check, outcome: 'automated' } } },
      ticket(),
    ),
  ).toThrow();
  vi.stubGlobal('localStorage', {
    setItem: (): never => {
      throw new Error('quota');
    },
  });
  expect(() => {
    saveVerification(ticket(), record);
  }).toThrow('quota');
});
