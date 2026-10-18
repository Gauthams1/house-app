import { expect, it, vi } from 'vitest';
import {
  commandPending,
  acknowledgeCommand,
  executeBuildingRequest,
  modelRevision,
  setCommandAccess,
  syncWorkspace,
} from './document-command-channel';
import { commandDeliverySchema } from '@house/project-model';
import { getMcpPolicy, updateMcpPolicy } from './mcp-policy-service';
import { mcpCommandReply } from './mcp-command-reply';
function sync(readOnly = false): void {
  syncWorkspace(
    JSON.stringify({
      file: { version: 1, name: 'Fixture', elements: [] },
      revision: 4,
      readOnly,
    }),
    (text): void => {
      const command = commandDeliverySchema.parse(JSON.parse(text));
      acknowledgeCommand(JSON.stringify({ id: command.id, revision: 5, error: '' }));
    },
  );
}
it('settles revoked delivery and ignores a late receipt', async (): Promise<void> => {
  let id = '';
  syncWorkspace(
    JSON.stringify({
      file: { version: 1, name: 'Fixture', elements: [] },
      revision: 4,
      readOnly: false,
    }),
    (text): void => {
      id = commandDeliverySchema.parse(JSON.parse(text)).id;
    },
  );
  setCommandAccess(true);
  const result = executeBuildingRequest({ revision: 4, command: { type: 'initialize' } });
  setCommandAccess(false);
  expect(commandPending()).toBe(true);
  await expect(result).resolves.toHaveProperty(
    'error',
    expect.stringContaining('revoked'),
  );
  expect((): void => {
    acknowledgeCommand(JSON.stringify({ id, revision: 5, error: '' }));
  }).not.toThrow();
  expect(commandPending()).toBe(false);
});
it('requires explicit writes, checks revision and acknowledges actual renderer completion', async (): Promise<void> => {
  sync();
  setCommandAccess(false);
  await expect(
    executeBuildingRequest({ revision: 4, command: { type: 'initialize' } }),
  ).rejects.toThrow('disabled');
  setCommandAccess(true);
  await expect(
    executeBuildingRequest({ revision: 3, command: { type: 'initialize' } }),
  ).rejects.toThrow('Stale');
  await expect(
    executeBuildingRequest({ revision: 4, command: { type: 'initialize' } }),
  ).resolves.toHaveProperty('revision', 5);
  expect(modelRevision()).toBe(4);
  setCommandAccess(false);
});
it('refuses reviewer writes and unrecognized command properties', async (): Promise<void> => {
  sync(true);
  setCommandAccess(true);
  await expect(
    executeBuildingRequest({ revision: 4, command: { type: 'initialize' } }),
  ).rejects.toThrow('read-only');
  await expect(
    executeBuildingRequest({
      revision: 4,
      command: { type: 'initialize', filePath: '/tmp/escape' },
    }),
  ).rejects.toThrow();
  setCommandAccess(false);
});
it('returns MCP errors for disabled writes without filesystem or renderer mutations', async (): Promise<void> => {
  sync();
  setCommandAccess(false);
  const result = await mcpCommandReply({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: {
      name: 'house_command',
      arguments: { revision: 4, command: { type: 'initialize' } },
    },
  });
  expect(result).toHaveProperty('result.isError', true);
});
it('revokes the prior project edit grant when the active project changes', async (): Promise<void> => {
  const deliver = (): void => {
    return;
  };
  const state = {
    file: { version: 1, name: 'Fixture', elements: [] },
    revision: 4,
    readOnly: false,
  };
  syncWorkspace(JSON.stringify({ ...state, projectId: 'first' }), deliver);
  setCommandAccess(true);
  syncWorkspace(JSON.stringify({ ...state, projectId: 'second' }), deliver);
  await expect(
    executeBuildingRequest({
      projectId: 'second',
      revision: 4,
      command: { type: 'new', upper: 0, basements: 0 },
    }),
  ).rejects.toThrow('disabled');
});

it('retains uncertain deliveries after timeout so policy changes wait for a late acknowledgement', async () => {
  vi.useFakeTimers();
  const delivery = undelivered();
  try {
    await verifyUncertain(delivery);
  } finally {
    vi.useRealTimers();
    setCommandAccess(false);
  }
});
function undelivered(): {
  result: Promise<import('./document-command-channel').CommandResult>;
  receipt: () => string;
} {
  let id = '';
  syncWorkspace(
    JSON.stringify({
      file: { version: 1, name: 'Fixture', elements: [] },
      revision: 4,
      readOnly: false,
    }),
    (text) => {
      id = commandDeliverySchema.parse(JSON.parse(text)).id;
    },
  );
  setCommandAccess(true);
  return {
    result: executeBuildingRequest({ revision: 4, command: { type: 'initialize' } }),
    receipt: () => JSON.stringify({ id, revision: 5, error: '' }),
  };
}
async function verifyUncertain(delivery: ReturnType<typeof undelivered>): Promise<void> {
  await vi.advanceTimersByTimeAsync(5001);
  await expect(delivery.result).resolves.toHaveProperty(
    'error',
    expect.stringContaining('did not acknowledge'),
  );
  expect(commandPending()).toBe(true);
  await expect(
    updateMcpPolicy({ policy: getMcpPolicy().policy, revision: getMcpPolicy().revision }),
  ).rejects.toThrow('pending or unknown');
  acknowledgeCommand(delivery.receipt());
  expect(commandPending()).toBe(false);
}
