import { describe, expect, it } from 'vitest';
import type { ObservedClient } from '@house/desktop-bridge';
import { accessText, assistantRows } from './assistants';
import type { AssistantRow } from './assistants';
const seen = (...names: string[]): ObservedClient[] =>
  names.map((name) => ({ name, version: '1.0', lastSeenAt: 1 }));
const isConnected = (row: AssistantRow): boolean => row.connected;
const said = (...names: string[]): string =>
  accessText(true, assistantRows(seen(...names)));
describe('assistants that have connected', () => {
  it('lists those that Home helps to set up, connected or not', () => {
    expect(assistantRows([])).toEqual([
      { name: 'Claude Code', connected: false },
      { name: 'Codex', connected: false },
      { name: 'OpenCode', connected: false },
    ]);
  });
  it('knows them by the names that they give themselves', () => {
    const rows = assistantRows(seen('claude-code', 'codex-mcp-client'));
    expect(rows.map(isConnected)).toEqual([true, true, false]);
    expect(rows).toHaveLength(3);
  });
  it('adds every other assistant once, under its own name', () => {
    const rows = assistantRows(seen('zed', 'zed', ' ', 'Codex')).slice(3);
    expect(rows).toEqual([
      { name: 'zed', connected: true },
      { name: 'Unnamed assistant', connected: true },
    ]);
  });
});
describe('what the panel says about access', () => {
  it('says how to turn it on when it is off, whoever connected before', () => {
    const rows = assistantRows(seen('Codex'));
    const off = 'Assistant access is off. Turn it on in Settings → Connections.';
    expect(accessText(false, rows)).toBe(off);
  });
  it('names up to three assistants and counts more', () => {
    const on = 'Assistant access is on, on this Mac only. ';
    expect(said()).toBe(`${on}No assistant has connected yet.`);
    expect(said('codex')).toBe(`${on}Codex has connected.`);
    expect(said('zed', 'codex')).toBe(`${on}Codex and zed have connected.`);
    expect(said('zed', 'codex', 'opencode')).toBe(
      `${on}Codex, OpenCode and zed have connected.`,
    );
    expect(said('a', 'b', 'c', 'd')).toBe(`${on}4 assistants have connected.`);
  });
});
