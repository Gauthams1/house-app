import type { EditorStore } from '@house/editor-state';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { defaultMcpPolicy } from '@house/desktop-bridge';
import { installMcpPolicy } from './mcp-policy-state';
import { setCommandAccess } from './document-command-channel';
import {
  policyStore,
  servePolicy,
  closePolicy,
  policyRpc,
} from './mcp-policy-http.test-support';
beforeEach(() => {
  installMcpPolicy(defaultMcpPolicy());
});
afterEach(() => {
  setCommandAccess(false);
  installMcpPolicy(defaultMcpPolicy());
});
it('rejects cached level tools, generic dispatch and previews over real HTTP without editing Redux', async () => {
  const store = policyStore(),
    { server, url } = await servePolicy(store);
  try {
    const before = await policyRpc(url, 'tools/list');
    expect(before.result.tools.map((t) => t.name)).toContain('house_add_level');
    denyLevels();
    await rejectedRoutes(url, store.getState().workspace.revision);
    const after = await policyRpc(url, 'tools/list');
    expect(after.result.tools.map((t) => t.name)).not.toContain('house_add_level');
    expectUnchanged(store);
  } finally {
    await closePolicy(server);
  }
});
async function rejectedRoutes(url: string, revision: number): Promise<void> {
  const command = { type: 'level-add', kind: 'upper' };
  const request = { projectId: 'policy-http', revision, command };
  for (const [name, args] of [
    ['house_add_level', { projectId: 'policy-http', revision, kind: 'upper' }],
    ['house_command', request],
    ['house_command', { ...request, command: { type: 'batch', commands: [command] } }],
    ['house_preview_changes', request],
    ['house_get_project', {}],
    ['house_project', {}],
    ['house_get_level', { id: 'G' }],
  ] as const)
    expect(await policyRpc(url, 'tools/call', { name, arguments: args })).toHaveProperty(
      'result.isError',
      true,
    );
  const p = defaultMcpPolicy();
  p.scopes.levels.write = false;
  installMcpPolicy(p);
  expect(
    await policyRpc(url, 'tools/call', {
      name: 'house_preview_changes',
      arguments: request,
    }),
  ).toHaveProperty('result.isError', true);
}
it('revalidates stored proposal impacts at Apply even when bypassing policy-update revocation in a fixture', async () => {
  const store = policyStore(),
    { server, url } = await servePolicy(store);
  try {
    const draft = await policyRpc(url, 'tools/call', {
      name: 'house_preview_changes',
      arguments: {
        projectId: 'policy-http',
        revision: store.getState().workspace.revision,
        command: { type: 'level-add', kind: 'upper' },
      },
    });
    const p = defaultMcpPolicy();
    p.scopes.levels.write = false;
    installMcpPolicy(p);
    setCommandAccess(true);
    expect(
      await policyRpc(url, 'tools/call', {
        name: 'house_apply_changes',
        arguments: {
          changeSetId: draft.result.structuredContent.data.changeSetId,
          revision: store.getState().workspace.revision,
          idempotencyKey: 'blocked-level-apply',
        },
      }),
    ).toHaveProperty('result.isError', true);
    expect(store.getState().workspace.past).toHaveLength(0);
  } finally {
    await closePolicy(server);
  }
});
it('rejects cached hidden read names while leaving explicitly permitted reads usable', async () => {
  const store = policyStore(),
    { server, url } = await servePolicy(store);
  try {
    const p = defaultMcpPolicy();
    p.disabledTools = ['house_get_plot'];
    installMcpPolicy(p);
    expect(
      await policyRpc(url, 'tools/call', { name: 'house_get_plot', arguments: {} }),
    ).toHaveProperty('result.isError', true);
    expect(
      await policyRpc(url, 'tools/call', { name: 'house_list_levels', arguments: {} }),
    ).not.toHaveProperty('result.isError', true);
  } finally {
    await closePolicy(server);
  }
});

function denyLevels(): void {
  const p = defaultMcpPolicy();
  p.scopes.levels.write = false;
  p.scopes.levels.read = false;
  installMcpPolicy(p);
  setCommandAccess(true);
}
function expectUnchanged(store: EditorStore): void {
  expect(store.getState().workspace.past).toHaveLength(0);
  expect(store.getState().workspace.building?.levels).toHaveLength(1);
}
