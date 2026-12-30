import { afterEach, expect, it, vi } from 'vitest';
import { parseTicketCatalog, ticketSchema } from './schema';
import { filterTickets, ticketName, tickets } from './ticket-list';
import type { TicketFilter } from './ticket-list';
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
  const find = (filter: Partial<TicketFilter>): string[] =>
    filterTickets([ticket(), retired], {
      text: '',
      area: '',
      status: 'all',
      ...filter,
    }).map((found) => found.id);
  expect(find({ text: 'TEST01', area: 'product', status: 'partial' })).toEqual([
    'TEST01',
  ]);
  expect(find({ text: 'VoiceOver', status: 'active' })).toEqual(['TEST01']);
  expect(find({ text: 'VoiceOver' })).toEqual(['TEST01', 'OLD01']);
  expect(find({ area: 'building' })).toEqual([]);
  expect(find({ text: 'no-such-ticket' })).toEqual([]);
});
it('names a ticket without repeating its id', () => {
  const name = (id: string, title: string): string => ticketName({ id, title });
  expect(name('HEN04', 'HEN04 — Planting panel')).toBe('Planting panel');
  expect(name('10', '10-macos-release')).toBe('macOS release');
  expect(name('09', '09-mcp')).toBe('MCP');
  expect(name('X1', 'Split project-model')).toBe('Split project-model');
  for (const each of tickets) expect(ticketName(each)).not.toMatch(/^[^A-Za-z0-9]|^$/);
});
it('roundtrips local manual results and rejects stale or cross-ticket evidence', () => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key),
    setItem: (key: string, value: string) => data.set(key, value),
  });
  const record = emptyVerification(ticket());
  saveVerification(ticket(), record);
  const saved = readVerification(ticket());
  expect(saved).toMatchObject({ record, blocked: false, error: '' });
  data.set('house-ticket-checks-v1:TEST01', '{ half a file');
  expect(readVerification(ticket())).toMatchObject({
    blocked: true,
    original: '{ half a file',
    error: expect.stringContaining('cannot be read') as string,
  });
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
