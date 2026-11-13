import { afterEach, beforeEach, expect, it } from 'vitest';
import { appSnapshotSchema, appDeliverySchema } from '@house/project-model';
import { allowAllMcpPolicy, defaultMcpPolicy } from '@house/desktop-bridge';
import type { Server } from 'node:http';
import { syncApplication, acknowledgeApplication } from './application-channel';
import { installMcpPolicy } from './mcp-policy-state';
import { setCommandAccess } from './document-command-channel';
import {
  policyStore,
  servePolicy,
  closePolicy,
  policyRpc,
} from './mcp-policy-http.test-support';
let server: Server | undefined;
let url = '';
let deliveries = 0;
beforeEach(async () => {
  installMcpPolicy(allowAllMcpPolicy());
  const endpoint = await servePolicy(policyStore());
  server = endpoint.server;
  url = endpoint.url;
  deliveries = 0;
  syncApplication(JSON.stringify(state()), accept);
});
afterEach(async () => {
  if (server) await closePolicy(server);
  setCommandAccess(false);
  installMcpPolicy(defaultMcpPolicy());
});
it('discovers and navigates app over authenticated MCP without a model edit grant', async () => {
  const tools = await policyRpc(url, 'tools/list');
  expect(tools.result.tools.map((t) => t.name)).toEqual(
    expect.arrayContaining([
      'house_list_projects',
      'house_open_project',
      'house_navigate',
    ]),
  );
  const result = await call('house_navigate', {
    revision: 10,
    page: 'settings',
    tab: 'connections',
  });
  expect(result.result.isError).toBe(false);
  expect(deliveries).toBe(1);
  expect(await call('house_navigate', { revision: 10, page: 'home' })).toHaveProperty(
    'result.isError',
    true,
  );
});
it('blocks direct cached app writes after a category or individual tool is denied', async () => {
  const p = allowAllMcpPolicy();
  p.scopes.library.write = false;
  p.disabledTools = ['house_navigate'];
  installMcpPolicy(p);
  expect(
    await call('house_open_project', { revision: 10, projectId: 'policy-http' }),
  ).toHaveProperty('result.isError', true);
  expect(await call('house_navigate', { revision: 10, page: 'home' })).toHaveProperty(
    'result.isError',
    true,
  );
  expect(deliveries).toBe(0);
});
it('does not let library export bypass a denied model read category', async () => {
  const p = allowAllMcpPolicy();
  p.scopes.spaces.read = false;
  installMcpPolicy(p);
  expect(await call('house_export_project', {})).toHaveProperty('result.isError', true);
  const listed = await call('house_list_projects', {});
  expect(listed.result.isError).toBe(false);
});
it.each([
  ['house_trash_project', { revision: 10, projectId: 'policy-http' }],
  ['house_rename_project', { revision: 10, projectId: 'policy-http', name: 'Renamed' }],
  ['house_create_project', { revision: 10, template: 'blank' }],
  ['house_open_project', { revision: 10, projectId: 'policy-http' }],
  ['house_navigate', { revision: 10, page: 'home' }],
])('refuses %s with the bare token under a fresh default policy', async (name, args) => {
  installMcpPolicy(defaultMcpPolicy());
  const denied = await call(name, args);
  expect(denied).toHaveProperty('result.isError', true);
  expect(denied).toHaveProperty(
    'result.content.0.text',
    expect.stringContaining(`MCP exposure denied for ${name}`),
  );
  expect(deliveries).toBe(0);
  expect(await call('house_list_projects', {})).toHaveProperty('result.isError', false);
});
function call(name: string, args: unknown): ReturnType<typeof policyRpc> {
  return policyRpc(url, 'tools/call', { name, arguments: args });
}
function state(): ReturnType<typeof appSnapshotSchema.parse> {
  return appSnapshotSchema.parse({
    revision: 10,
    page: 'home',
    tab: 'general',
    view: 'plan',
    selected: '',
    activeProjectId: 'policy-http',
    activeLevel: 'G',
    readOnly: false,
    persistent: true,
    preferences: {},
    theme: 'light',
    grid: true,
    projects: [],
  });
}
function accept(text: string): void {
  const request = appDeliverySchema.parse(JSON.parse(text));
  deliveries += 1;
  syncApplication(JSON.stringify({ ...state(), revision: 11, page: 'settings' }), accept);
  acknowledgeApplication(JSON.stringify({ id: request.id, error: '' }));
}
