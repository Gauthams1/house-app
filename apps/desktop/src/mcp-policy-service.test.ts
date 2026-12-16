import { expect, it } from 'vitest';
import {
  allowAllMcpPolicy,
  defaultMcpPolicy,
  mcpToolCatalog,
} from '@house/desktop-bridge';
import type { McpPolicy } from '@house/desktop-bridge';
import { createMcpPolicyService } from './mcp-policy-service';
import type { McpPolicyService } from './mcp-policy-service';
import { PolicyStateStore } from './mcp-policy-state';
import type { PolicyStore } from './mcp-policy-storage';

class MemoryStore implements PolicyStore {
  saved: McpPolicy[] = [];
  constructor(
    private readonly stored?: McpPolicy,
    private readonly fail: { read?: Error; save?: Error } = {},
  ) {}
  read(): Promise<McpPolicy | undefined> {
    return this.fail.read ? Promise.reject(this.fail.read) : Promise.resolve(this.stored);
  }
  save(policy: McpPolicy): Promise<void> {
    if (this.fail.save) return Promise.reject(this.fail.save);
    this.saved.push(policy);
    return Promise.resolve();
  }
}

function service(
  state = new PolicyStateStore(),
  deps: Parameters<typeof createMcpPolicyService>[0] = {},
): McpPolicyService {
  return createMcpPolicyService({
    state,
    commandPending: (): boolean => false,
    applicationPending: (): boolean => false,
    setCommandAccess: (): void => undefined,
    ...deps,
  });
}

it('keeps state and revisions independent per instance', async () => {
  const a = service();
  const b = service();
  await a.initialize(new MemoryStore(allowAllMcpPolicy()));
  await b.initialize(new MemoryStore());
  expect(a.get().policy).toEqual(allowAllMcpPolicy());
  expect(b.get().policy).toEqual(defaultMcpPolicy());
});

it('applies an update to one instance without touching another', async () => {
  const a = service();
  const b = service();
  const policy = defaultMcpPolicy();
  policy.disabledTools = ['house_get_plot'];
  await a.initialize(new MemoryStore());
  await a.update({ policy, revision: a.get().revision });
  expect(a.get().policy.disabledTools).toEqual(['house_get_plot']);
  expect(b.get().policy.disabledTools).toEqual([]);
  expect(b.get().revision).toBe(0);
});

it('saves only to the instance own store', async () => {
  const storeA = new MemoryStore();
  const storeB = new MemoryStore();
  const a = service();
  const b = service();
  await a.initialize(storeA);
  await b.initialize(storeB);
  await a.update({ policy: a.get().policy, revision: a.get().revision });
  expect([storeA.saved.length, storeB.saved.length]).toEqual([1, 0]);
});

it('loads, persists through the fake store and revokes write access on Apply', async () => {
  const revoked: boolean[] = [];
  const a = service(new PolicyStateStore(), { setCommandAccess: (v) => revoked.push(v) });
  const store = new MemoryStore();
  await a.initialize(store);
  const state = a.get();
  state.policy.scopes.levels.write = false;
  const next = await a.update({ policy: state.policy, revision: state.revision });
  expect(store.saved).toEqual([state.policy]);
  expect(next.revision).toBe(state.revision + 1);
  expect(revoked).toEqual([false]);
});

it('fails closed with every tool disabled when the store cannot be read', async () => {
  const a = service();
  await a.initialize(new MemoryStore(undefined, { read: new Error('corrupt') }));
  expect(a.get().error).toContain('blocked');
  expect(a.get().policy.disabledTools).toEqual(mcpToolCatalog.map((t) => t.name));
});

it('keeps policy and grants when saving fails', async () => {
  const revoked: boolean[] = [];
  const state = new PolicyStateStore();
  const a = service(state, { setCommandAccess: (v) => revoked.push(v) });
  await a.initialize(new MemoryStore(undefined, { save: new Error('disk') }));
  const loaded = a.get();
  await expect(
    a.update({ policy: defaultMcpPolicy(), revision: loaded.revision }),
  ).rejects.toThrow('disk');
  expect(a.get()).toEqual(loaded);
  expect(revoked).toEqual([]);
  expect(state.policyUpdating()).toBe(false);
});

it('rejects stale revisions without saving', async () => {
  const store = new MemoryStore();
  const a = service();
  await a.initialize(store);
  await expect(
    a.update({ policy: defaultMcpPolicy(), revision: a.get().revision - 1 }),
  ).rejects.toThrow('Reload');
  expect(store.saved).toEqual([]);
});

it('rejects updates before initialization and while a command outcome is pending', async () => {
  const uninitialized = service();
  const first = uninitialized.get();
  await expect(
    uninitialized.update({ policy: first.policy, revision: first.revision }),
  ).rejects.toThrow('not initialized');
  const busy = service(new PolicyStateStore(), {
    applicationPending: (): boolean => true,
  });
  await busy.initialize(new MemoryStore());
  await expect(
    busy.update({ policy: busy.get().policy, revision: busy.get().revision }),
  ).rejects.toThrow('pending or unknown');
});

it('serializes concurrent updates with the busy flag', async () => {
  const state = new PolicyStateStore();
  const a = service(state);
  await a.initialize(new MemoryStore());
  const { policy, revision } = a.get();
  const first = a.update({ policy, revision });
  expect(state.policyUpdating()).toBe(true);
  await expect(a.update({ policy, revision })).rejects.toThrow(
    'Another permission update',
  );
  await first;
  expect(state.policyUpdating()).toBe(false);
});
