import { mkdtemp, rm, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import {
  allowAllMcpPolicy,
  defaultMcpPolicy,
  mcpToolCatalog,
} from '@house/desktop-bridge';
import { getMcpPolicy, initializeMcpPolicy, updateMcpPolicy } from './mcp-policy-service';
import {
  installMcpPolicy,
  beginPolicyUpdate,
  finishPolicyUpdate,
} from './mcp-policy-state';
import { toolPermitted } from './mcp-tool-access';
import { setCommandAccess, commandAccessEnabled } from './document-command-channel';
let dir = '';
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'house-mcp-policy-'));
  await initializeMcpPolicy(join(dir, 'permissions.json'));
});
afterEach(async () => {
  finishPolicyUpdate();
  setCommandAccess(false);
  installMcpPolicy(defaultMcpPolicy());
  await rm(dir, { recursive: true, force: true });
});
it('persists while stopped, reloads exactly and revokes the project edit grant on Apply', async () => {
  const state = getMcpPolicy(),
    policy = state.policy;
  policy.scopes.levels.write = false;
  policy.disabledTools = ['house_get_plot'];
  setCommandAccess(true);
  await updateMcpPolicy({ policy, revision: state.revision });
  expect(commandAccessEnabled()).toBe(false);
  await initializeMcpPolicy(join(dir, 'permissions.json'));
  expect(getMcpPolicy().policy).toEqual(policy);
  expect(
    JSON.parse(await readFile(join(dir, 'permissions.json'), 'utf8')),
  ).not.toHaveProperty('token');
});
it('keeps effective policy and grants on failed storage or stale revisions', async () => {
  await writeFile(join(dir, 'not-a-directory'), 'fixture');
  await initializeMcpPolicy(join(dir, 'not-a-directory', 'policy.json'));
  const before = getMcpPolicy();
  setCommandAccess(true);
  await expect(
    updateMcpPolicy({ policy: defaultMcpPolicy(), revision: before.revision }),
  ).rejects.toThrow();
  expect(getMcpPolicy()).toEqual(before);
  expect(commandAccessEnabled()).toBe(true);
  await expect(
    updateMcpPolicy({ policy: defaultMcpPolicy(), revision: before.revision - 1 }),
  ).rejects.toThrow('Reload');
});
it('fails closed for corrupt saved policies and blocks calls during atomic policy replacement', async () => {
  await writeFile(join(dir, 'permissions.json'), '{malformed');
  await initializeMcpPolicy(join(dir, 'permissions.json'));
  expect(getMcpPolicy().error).toContain('blocked');
  expect(mcpToolCatalog.filter((t) => toolPermitted(t.name))).toHaveLength(0);
  installMcpPolicy(defaultMcpPolicy());
  beginPolicyUpdate(getMcpPolicy().revision);
  expect(toolPermitted('house_get_plot')).toBe(false);
  finishPolicyUpdate();
  expect(toolPermitted('house_get_plot')).toBe(true);
});
it('creates new policies with library and application writes off but keeps a stored opt-in', async () => {
  const stored = join(dir, 'opted-in.json');
  await initializeMcpPolicy(join(dir, 'fresh.json'));
  expect(getMcpPolicy().policy.scopes.library.write).toBe(false);
  expect(getMcpPolicy().policy.scopes.application.write).toBe(false);
  await writeFile(stored, JSON.stringify(allowAllMcpPolicy()));
  await initializeMcpPolicy(stored);
  expect(getMcpPolicy().policy).toEqual(allowAllMcpPolicy());
  expect(getMcpPolicy().policy.scopes.library.write).toBe(true);
});
