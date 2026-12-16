import { expect, it } from 'vitest';
import { appSnapshotSchema, appDeliverySchema } from '@house/project-model';
import { createApplicationChannel } from './application-channel';
import type { ApplicationChannel } from './application-channel';

const snapshot = JSON.stringify(
  appSnapshotSchema.parse({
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
  }),
);
const navigate = { revision: 1, command: { type: 'navigate', page: 'settings' } };

function channel(
  sent: string[] = [],
  deps: Parameters<typeof createApplicationChannel>[0] = {},
): ApplicationChannel {
  const created = createApplicationChannel({
    commandPending: (): boolean => false,
    ...deps,
  });
  created.syncApplication(snapshot, (text): void => {
    sent.push(text);
  });
  return created;
}

function receipt(text: string | undefined): string {
  return JSON.stringify({
    id: appDeliverySchema.parse(JSON.parse(text ?? '')).id,
    error: '',
  });
}

it('keeps snapshot and pending state independent per instance', async () => {
  const sent: string[] = [];
  const a = channel(sent);
  const b = createApplicationChannel();
  expect(() => b.applicationState()).toThrow('has not synchronized');
  const result = a.executeApplicationRequest(navigate);
  expect([a.applicationPending(), b.applicationPending()]).toEqual([true, false]);
  a.acknowledgeApplication(receipt(sent[0]));
  await expect(result).resolves.toMatchObject({ error: '', revision: 1 });
  expect(a.applicationPending()).toBe(false);
});

it('delivers through the injected sender with the injected id', async () => {
  const sent: string[] = [];
  const a = channel(sent, { newId: (): string => 'app-id' });
  const result = a.executeApplicationRequest(navigate);
  expect(JSON.parse(sent[0] ?? '')).toMatchObject({ id: 'app-id' });
  expect(() => {
    a.acknowledgeApplication(JSON.stringify({ id: 'wrong', error: '' }));
  }).toThrow('Unknown app receipt');
  a.acknowledgeApplication(JSON.stringify({ id: 'app-id', error: 'bad' }));
  await expect(result).resolves.toMatchObject({ errorCode: 'COMMAND_REJECTED' });
});

it('refuses while the injected command channel is pending', async () => {
  const a = channel([], { commandPending: (): boolean => true });
  await expect(a.executeApplicationRequest(navigate)).rejects.toThrow('pending');
});

it('refuses stale revisions and an unavailable sender', async () => {
  const a = channel();
  await expect(a.executeApplicationRequest({ ...navigate, revision: 0 })).rejects.toThrow(
    'Stale',
  );
  const unsynced = createApplicationChannel({ commandPending: (): boolean => false });
  await expect(unsynced.executeApplicationRequest(navigate)).rejects.toThrow(
    'has not synchronized',
  );
});

it('keeps a timed-out outcome blocked until its late receipt only', async () => {
  const sent: string[] = [];
  const a = channel(sent, { timeoutMs: 5 });
  await expect(a.executeApplicationRequest(navigate)).resolves.toMatchObject({
    errorCode: 'DELIVERY_UNCONFIRMED',
  });
  expect(a.applicationPending()).toBe(true);
  await expect(a.executeApplicationRequest(navigate)).rejects.toThrow('pending');
  a.acknowledgeApplication(receipt(sent[0]));
  expect(a.applicationPending()).toBe(false);
  expect(() => {
    a.acknowledgeApplication(receipt(sent[0]));
  }).toThrow('Unknown app receipt');
});
