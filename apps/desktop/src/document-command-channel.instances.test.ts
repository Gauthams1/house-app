import { expect, it } from 'vitest';
import { commandDeliverySchema } from '@house/project-model';
import { createDocumentCommandChannel } from './document-command-channel';
import type { DocumentCommandChannel } from './document-command-channel';

const initialize = { revision: 4, command: { type: 'initialize' } };

function workspace(projectId = 'p1'): string {
  return JSON.stringify({
    projectId,
    revision: 4,
    readOnly: false,
    file: { version: 1, name: projectId, elements: [] },
  });
}

function channel(
  sent: string[] = [],
  deps: Parameters<typeof createDocumentCommandChannel>[0] = {},
): DocumentCommandChannel {
  const created = createDocumentCommandChannel({
    applicationPending: (): boolean => false,
    assertCommandPermission: (_command, before) => before,
    ...deps,
  });
  created.syncWorkspace(workspace(), (text): void => {
    sent.push(text);
  });
  return created;
}

function receipt(text: string | undefined): string {
  const id = commandDeliverySchema.parse(JSON.parse(text ?? '')).id;
  return JSON.stringify({ id, revision: 5, error: '' });
}

it('keeps snapshot and access independent per instance', () => {
  const a = channel();
  const b = createDocumentCommandChannel();
  expect(b.modelRevision()).toBeUndefined();
  a.setCommandGrant('session');
  expect([a.commandAccessEnabled(), b.commandAccessEnabled()]).toEqual([true, false]);
  expect([a.commandGrantScope(), b.commandGrantScope()]).toEqual(['session', 'project']);
  expect(a.activeWorkspace()?.projectId).toBe('p1');
  expect(b.activeWorkspace()).toBeUndefined();
});

it('keeps the revocation epoch independent per instance', () => {
  const a = channel();
  const b = channel();
  a.setCommandAccess(true);
  expect(a.commandAccessEpoch()).toBe(0);
  a.setCommandAccess(false);
  a.setCommandAccess(false);
  expect([a.commandAccessEpoch(), b.commandAccessEpoch()]).toEqual([2, 0]);
});

it('delivers through the injected sender and resolves on the matching receipt', async () => {
  const sent: string[] = [];
  const a = channel(sent, { newId: (): string => 'fixed-id' });
  const other = channel();
  a.setCommandAccess(true);
  const result = a.executeBuildingRequest(initialize);
  expect(JSON.parse(sent[0] ?? '')).toMatchObject({ id: 'fixed-id', projectId: 'p1' });
  expect([a.commandPending(), other.commandPending()]).toEqual([true, false]);
  a.acknowledgeCommand(receipt(sent[0]));
  await expect(result).resolves.toMatchObject({ deliveryId: 'fixed-id', revision: 5 });
  expect(a.commandPending()).toBe(false);
});

it('rejects a receipt for an unknown delivery', () => {
  const a = channel();
  a.setCommandAccess(true);
  void a.executeBuildingRequest(initialize);
  expect(() => {
    a.acknowledgeCommand(JSON.stringify({ id: 'other', revision: 5, error: '' }));
  }).toThrow('Unknown command receipt');
  a.setCommandAccess(false);
});

it('blocks writes while the injected application channel is pending', async () => {
  const a = channel([], { applicationPending: (): boolean => true });
  a.setCommandAccess(true);
  await expect(a.executeBuildingRequest(initialize)).rejects.toThrow(
    'pending or unknown',
  );
});

it('denies when the injected permission check throws and never delivers', async () => {
  const sent: string[] = [];
  const a = channel(sent, { assertCommandPermission: deny });
  a.setCommandAccess(true);
  await expect(a.executeBuildingRequest(initialize)).rejects.toThrow('denied by fake');
  expect(sent).toEqual([]);
  expect(a.commandPending()).toBe(false);
});

function noop(): void {
  return;
}

function deny(): never {
  throw new Error('denied by fake');
}

it('revocation settles the in-flight command and bumps the epoch', async () => {
  const a = channel();
  a.setCommandAccess(true);
  const result = a.executeBuildingRequest(initialize);
  a.setCommandAccess(false);
  expect(a.commandAccessEpoch()).toBe(1);
  const revoked = await result;
  expect(revoked.errorCode).toBe('DELIVERY_UNCONFIRMED');
  expect(revoked).toHaveProperty('error', expect.stringContaining('revoked'));
  expect(a.commandPending()).toBe(true);
});

it('tolerates the late receipt after revocation and stays write-disabled', async () => {
  const sent: string[] = [];
  const a = channel(sent);
  a.setCommandAccess(true);
  void a.executeBuildingRequest(initialize);
  a.setCommandAccess(false);
  a.acknowledgeCommand(receipt(sent[0]));
  expect(a.commandPending()).toBe(false);
  await expect(a.executeBuildingRequest(initialize)).rejects.toThrow('disabled');
});

it('keeps an unacknowledged timeout pending until the late receipt arrives', async () => {
  const sent: string[] = [];
  const a = channel(sent, { timeoutMs: 5 });
  a.setCommandAccess(true);
  const timedOut = await a.executeBuildingRequest(initialize);
  expect(timedOut.errorCode).toBe('DELIVERY_UNCONFIRMED');
  expect(timedOut.error).toContain('did not acknowledge');
  expect(a.commandPending()).toBe(true);
  a.acknowledgeCommand(receipt(sent[0]));
  expect(a.commandPending()).toBe(false);
});

it('project switch revokes a project grant and bumps the epoch', () => {
  const a = channel();
  a.setCommandGrant('project');
  const epoch = a.commandAccessEpoch();
  a.syncWorkspace(workspace('p2'), noop);
  expect(a.commandAccessEnabled()).toBe(false);
  expect(a.commandAccessEpoch()).toBe(epoch + 1);
});

it('project switch keeps a session grant but bumps the epoch', () => {
  const a = channel();
  a.setCommandGrant('session');
  const epoch = a.commandAccessEpoch();
  a.syncWorkspace(workspace('p2'), noop);
  expect(a.commandAccessEnabled()).toBe(true);
  expect(a.commandAccessEpoch()).toBe(epoch + 1);
  a.syncWorkspace(workspace('no-active-project'), noop);
  expect(a.commandAccessEnabled()).toBe(false);
});

it('rejects invalid access, grant and workspace input without changing state', () => {
  const a = channel();
  expect(() => {
    a.setCommandAccess('yes');
  }).toThrow('Invalid write access');
  expect(() => {
    a.setCommandGrant('forever');
  }).toThrow('Invalid model grant scope');
  expect(() => {
    a.syncWorkspace(5, noop);
  }).toThrow('Invalid workspace');
  expect(a.commandAccessEnabled()).toBe(false);
  expect(a.commandGrantScope()).toBe('project');
});
