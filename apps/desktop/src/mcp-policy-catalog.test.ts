import { afterEach, expect, it } from 'vitest';
import {
  allowAllMcpPolicy,
  defaultMcpPolicy,
  deniedMcpPolicy,
  mcpToolCatalog,
  mcpToolAllowed,
  parseMcpPolicy,
} from '@house/desktop-bridge';
import { mcpReply } from './mcp-protocol';
import { installMcpPolicy } from './mcp-policy-state';
import { readToolResult } from './mcp-read-results';
afterEach(() => {
  installMcpPolicy(defaultMcpPolicy());
});
it('has exact parity between the reviewable catalog and runtime discovery', () => {
  installMcpPolicy(allowAllMcpPolicy());
  const result = mcpReply({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, undefined) as {
    result: { tools: { name: string }[] };
  };
  expect(result.result.tools.map((t) => t.name).sort()).toEqual(
    mcpToolCatalog.map((t) => t.name).sort(),
  );
  expect(new Set(mcpToolCatalog.map((t) => t.name)).size).toBe(61);
  expect(mcpToolCatalog.every((t) => t.description.length > 0)).toBe(true);
});
it('removes category-denied broad aliases and hides exact tools even for cached reads', () => {
  const p = defaultMcpPolicy();
  p.scopes.levels.read = false;
  p.disabledTools = ['house_get_plot'];
  installMcpPolicy(p);
  for (const name of [
    'house_get_project',
    'house_project',
    'house_get_building',
    'house_building',
    'house_get_level',
    'house_get_plot',
  ])
    expect(mcpToolAllowed(name, p)).toBe(false);
  expect(readToolResult('house_get_plot', {}, undefined, 1)).toHaveProperty(
    'isError',
    true,
  );
  const info = readToolResult('house_server_info', {}, undefined, 1);
  expect(info).toHaveProperty(
    'structuredContent.data.tools',
    expect.not.arrayContaining(['house_get_plot', 'house_get_level']),
  );
});
it('rejects malformed or unknown grants and tool names rather than widening access', () => {
  const p = defaultMcpPolicy();
  expect(() =>
    parseMcpPolicy({
      ...p,
      scopes: { ...p.scopes, levels: { read: 'yes', write: true } },
    }),
  ).toThrow();
  expect(() => parseMcpPolicy({ ...p, disabledTools: ['house_shell'] })).toThrow();
  expect(() =>
    parseMcpPolicy({ ...p, disabledTools: ['house_get_plot', 'house_get_plot'] }),
  ).toThrow();
  expect(() =>
    parseMcpPolicy({
      ...p,
      scopes: { ...p.scopes, assets: { read: true, write: true } },
    }),
  ).toThrow();
  expect(mcpToolAllowed('house_unknown', p)).toBe(false);
  expect(mcpToolAllowed('house_apply_changes', deniedMcpPolicy())).toBe(false);
});
it('hides project-library and app-navigation write tools under a fresh default policy', () => {
  const found = mcpReply({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, undefined) as {
    result: { tools: { name: string }[] };
  };
  const names = found.result.tools.map((t) => t.name);
  expect(names).toEqual(
    expect.arrayContaining(['house_list_projects', 'house_get_app_state']),
  );
  for (const hidden of [
    'house_create_project',
    'house_rename_project',
    'house_trash_project',
    'house_import_project',
    'house_open_project',
    'house_navigate',
    'house_history',
  ])
    expect(names).not.toContain(hidden);
});
