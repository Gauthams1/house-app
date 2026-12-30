import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import * as ui from '@house/ui';
import { servicesFixture } from '../services/services-fixture';
import { SettingsServicesContext } from '../services/SettingsServices';
import { ComponentResult } from './components/ComponentResult';
import { families } from './components/ComponentsPage';
import { tickets } from './tickets/ticket-list';
import { TicketResult } from './tickets/TicketResult';
const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  vi.stubGlobal('localStorage', { getItem: (key: string) => stored.get(key) ?? null });
});
afterEach(() => {
  vi.unstubAllGlobals();
});
const render = (children: ReactElement): string =>
  renderToStaticMarkup(
    createElement(SettingsServicesContext, { value: servicesFixture(), children }),
  );
const parts = families.flatMap((family) => family.parts.split(', ')).filter(Boolean);
/** `TabsList` belongs to `Tabs`, and `badgeVariants` to `Badge`. */
const isShown = (name: string): boolean =>
  parts.some((part) => name.toLowerCase().startsWith(part.toLowerCase()));
it.each(families)('shows $name in light and dark', (family) => {
  const html = render(createElement(ComponentResult, { family }));
  expect(html.match(/data-theme="(light|dark)" aria-label/g)).toHaveLength(2);
  for (const name of family.parts.split(', ').filter(Boolean))
    expect(ui).toHaveProperty(name);
  expect(html.includes('Disabled example')).toBe(!family.still);
});
it('shows every shared control in some family', () => {
  const unseen = Object.keys(ui).filter((name) => !isShown(name));
  // The key under which several fields hold one unsaved value draws nothing.
  expect(unseen).toEqual(['stagedFieldKey']);
});
it('shows every ticket with its scenarios and a place for your result', () => {
  for (const ticket of tickets) {
    const html = render(createElement(TicketResult, { ticket }));
    expect(html.match(/<fieldset/g)).toHaveLength(ticket.acceptanceCriteria.length);
    expect(html).not.toContain('role="alert"');
  }
});
it('keeps notes of an older ticket and lets you save them before they go', () => {
  const [ticket] = tickets;
  if (!ticket) throw new Error('No tickets');
  const old = { schemaVersion: 1, ticketId: ticket.id, ticketRevision: '', checks: {} };
  stored.set(`house-ticket-checks-v1:${ticket.id}`, JSON.stringify(old));
  const html = render(createElement(TicketResult, { ticket }));
  expect(html).toContain('These notes belong to an older ticket.');
  expect(html).toContain('Export saved notes');
  expect(html.match(/<fieldset[^>]* disabled=""/g)).not.toBeNull();
});
