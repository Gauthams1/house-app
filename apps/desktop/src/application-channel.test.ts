import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { appSnapshotSchema, appDeliverySchema } from '@house/project-model';
import {
  syncApplication,
  applicationState,
  executeApplicationRequest,
  acknowledgeApplication,
  applicationPending,
} from './application-channel';
import {
  setCommandAccess,
  setCommandGrant,
  commandAccessEnabled,
  syncWorkspace,
} from './document-command-channel';
import { mcpCommandReply } from './mcp-command-reply';
import { installMcpPolicy } from './mcp-policy-state';
import { defaultMcpPolicy, parseMcpPolicy } from '@house/desktop-bridge';
const initial = appSnapshotSchema.parse({
  revision: 1,
  page: 'home',
  tab: 'general',
  view: 'plan',
  selected: '',
  activeProjectId: 'p1',
  activeLevel: 'G',
  readOnly: false,
  persistent: true,
  preferences: {},
  theme: 'light',
  grid: true,
  projects: [],
});
let sent = '';
beforeEach(() => {
  installMcpPolicy(defaultMcpPolicy());
  setCommandAccess(false);
  syncApplication(JSON.stringify(initial), (text) => {
    sent = text;
  });
});
afterEach(() => {
  setCommandAccess(false);
  vi.useRealTimers();
});
it('delivers typed app actions, blocks stale calls and resolves only matching receipts', async () => {
  const result = executeApplicationRequest({
    revision: 1,
    command: { type: 'navigate', page: 'settings' },
  });
  const delivery = appDeliverySchema.parse(JSON.parse(sent));
  expect(applicationPending()).toBe(true);
  await expect(
    executeApplicationRequest({
      revision: 1,
      command: { type: 'navigate', page: 'home' },
    }),
  ).rejects.toThrow('pending');
  expect(() => {
    acknowledgeApplication(JSON.stringify({ id: 'wrong', error: '' }));
  }).toThrow('Unknown');
  acknowledgeApplication(JSON.stringify({ id: delivery.id, error: '' }));
  expect(await result).toEqual({ id: delivery.id, error: '', revision: 1 });
  expect(applicationPending()).toBe(false);
  await expect(
    executeApplicationRequest({
      revision: 0,
      command: { type: 'navigate', page: 'home' },
    }),
  ).rejects.toThrow('Stale');
});
it('keeps unknown app outcomes blocked until late acknowledgement', async () => {
  vi.useFakeTimers();
  const result = executeApplicationRequest({
    revision: 1,
    command: { type: 'project-save' },
  });
  const delivery = appDeliverySchema.parse(JSON.parse(sent));
  await vi.advanceTimersByTimeAsync(5001);
  expect(await result).toHaveProperty('error', expect.stringContaining('acknowledge'));
  expect(applicationPending()).toBe(true);
  acknowledgeApplication(JSON.stringify({ id: delivery.id, error: '' }));
  expect(applicationPending()).toBe(false);
});
it('applies category and per-tool denials to cached app invocations', async () => {
  const policy = defaultMcpPolicy();
  policy.scopes.library.write = false;
  policy.disabledTools = ['house_get_app_state'];
  installMcpPolicy(policy);
  const denied = await call('house_create_project', {
    revision: 1,
    name: 'Denied',
    template: 'blank',
  });
  expect(denied).toHaveProperty('result.isError', true);
  expect(await call('house_get_app_state', {})).toHaveProperty('result.isError', true);
  expect(await call('house_list_projects', {})).toHaveProperty(
    'result.structuredContent.data.projects',
    [],
  );
});
it('session grant survives project switches; project grant does not', () => {
  workspace('one');
  setCommandGrant('project');
  workspace('two');
  expect(commandAccessEnabled()).toBe(false);
  setCommandGrant('session');
  workspace('three');
  expect(commandAccessEnabled()).toBe(true);
  setCommandAccess(false);
  expect(commandAccessEnabled()).toBe(false);
});
it('migrates old policies without silently granting new application access', () => {
  const policy = defaultMcpPolicy();
  const scopes: Record<string, unknown> = { ...policy.scopes };
  delete scopes['application'];
  delete scopes['library'];
  const migrated = parseMcpPolicy({ ...policy, scopes });
  expect(migrated.scopes.library).toEqual({ read: false, write: false });
  expect(migrated.scopes.application).toEqual({ read: false, write: false });
  expect(migrated.scopes.levels).toEqual(policy.scopes.levels);
});
it('app state contains no server token and rejects malformed read arguments', async () => {
  expect(JSON.stringify(await call('house_get_app_state', {}))).not.toContain('token');
  expect(await call('house_get_app_state', { surprise: true })).toHaveProperty(
    'result.isError',
    true,
  );
  expect(applicationState().page).toBe('home');
});
function call(name: string, args: unknown): Promise<object | undefined> {
  return mcpCommandReply({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name, arguments: args },
  });
}
function workspace(projectId: string): void {
  syncWorkspace(
    JSON.stringify({
      projectId,
      revision: 1,
      readOnly: false,
      file: { version: 1, name: projectId, elements: [] },
    }),
    () => undefined,
  );
}
