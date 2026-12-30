import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  allowAllMcpPolicy,
  defaultMcpPolicy,
  mcpScopes,
  mcpToolCatalog,
  mcpToolReason,
  readOnlyMcpPolicy,
} from '@house/desktop-bridge';
import type { McpToolPermission } from '@house/desktop-bridge';
import { browserPolicy, denyAll, savePolicy } from './policy-store';
import {
  policyChanges,
  toolNeeds,
  toolState,
  toolTitle,
  withGrant,
  withTool,
} from './policy-text';
import { findTools } from './ToolsResult';
const tool = (name: string): McpToolPermission =>
  mcpToolCatalog.find((item) => item.name === name) ?? raise(name);
function raise(name: string): never {
  throw new Error(`No tool ${name}`);
}
const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  vi.stubGlobal('window', {});
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});
it('calls a tool on exactly when the server would run it', () => {
  const start = defaultMcpPolicy();
  const policies = [
    start,
    allowAllMcpPolicy(),
    readOnlyMcpPolicy(),
    denyAll(),
    withGrant(start, ['levels', 'read'], false),
    withTool(start, 'house_get_plot', false),
  ];
  for (const policy of policies)
    for (const item of mcpToolCatalog)
      expect(toolState(item, policy) === 'On', item.name).toBe(
        mcpToolReason(item, policy) === '',
      );
});
it('names the category that blocks a tool, and what a tool needs', () => {
  const start = defaultMcpPolicy();
  expect(toolState(tool('house_navigate'), start)).toBe(
    'Blocked: Write is off for Application navigation',
  );
  expect(toolNeeds(tool('house_navigate'))).toBe(
    'Needs Read and Write: Application navigation',
  );
  expect(toolNeeds(tool('house_get_plot'))).toBe('Needs Read: Plot & site');
  expect(toolNeeds(tool('house_get_project'))).toBe('Needs Read: every model category');
  expect(toolNeeds(tool('house_add_level'))).toBe(
    'Needs Read and Write: Levels & floors, and edit permission',
  );
  expect(toolNeeds(tool('house_command'))).toBe(
    'Needs Read and Write on what it changes, and edit permission',
  );
});
it('counts each switch that differs from what is saved', () => {
  const start = defaultMcpPolicy();
  const changed = withTool(
    withGrant(start, ['library', 'write'], true),
    'house_get_plot',
    false,
  );
  expect(policyChanges(start, changed)).toBe(2);
  expect(policyChanges(start, withTool(changed, 'house_get_plot', true))).toBe(1);
  expect(policyChanges(start, start)).toBe(0);
});
it('lists every tool under one category and searches all of them', () => {
  const everything = { category: 'application', text: '', access: '' } as const;
  expect(findTools(everything)).toHaveLength(7);
  const listed = mcpScopes.flatMap(({ id }) =>
    findTools({ ...everything, category: id }),
  );
  expect(new Set(listed).size).toBe(mcpToolCatalog.length);
  expect(findTools({ ...everything, text: 'Get plot' })[0]?.name).toBe('house_get_plot');
  expect(findTools({ ...everything, access: 'write' }).length).toBeLessThan(7);
  expect(toolTitle('house_get_app_state')).toBe('Get app state');
});
it('saves in the browser, but not over a newer version', async () => {
  const saved = await savePolicy(readOnlyMcpPolicy(), 0);
  expect(browserPolicy()).toEqual(saved);
  await expect(savePolicy(allowAllMcpPolicy(), 0)).rejects.toThrow('another window');
  expect(browserPolicy().policy).toEqual(readOnlyMcpPolicy());
});
it('turns everything off when the saved permissions cannot be read', () => {
  stored.set('house-mcp-browser-policy-v1', '{broken');
  const { policy, error } = browserPolicy();
  expect(mcpToolCatalog.filter((item) => toolState(item, policy) === 'On')).toEqual([]);
  expect(error).toContain('could not be read');
});
