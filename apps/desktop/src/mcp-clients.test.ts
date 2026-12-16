import { beforeEach, expect, it } from 'vitest';
import {
  createClientRegistry,
  observeClient,
  observedClients,
  resetObservedClients,
} from './mcp-clients';
import { mcpReply } from './mcp-protocol';
beforeEach(resetObservedClients);
it('negotiates supported clients and records external initialize separately from the self-check', () => {
  const result = mcpReply(
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        clientInfo: { name: 'fixture-codex', version: '1' },
      },
    },
    undefined,
  );
  expect(result).toHaveProperty('result.protocolVersion', '2025-03-26');
  observeClient({ clientInfo: { name: 'Home connection check', version: '1' } });
  expect(observedClients()).toHaveLength(1);
  expect(observedClients()[0]).toMatchObject({ name: 'fixture-codex', version: '1' });
  expect(
    mcpReply(
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: { protocolVersion: 'unknown' },
      },
      undefined,
    ),
  ).toHaveProperty('result.protocolVersion', '2025-11-25');
});
it('bounds client metadata and clears it on revocation', () => {
  for (let i = 0; i < 10; i++)
    observeClient({
      clientInfo: { name: `client-${String(i)}`, version: 'a'.repeat(100) },
    });
  expect(observedClients()).toHaveLength(8);
  expect(observedClients()[0]?.name).toBe('client-2');
  expect(observedClients()[0]?.version.length).toBe(80);
  resetObservedClients();
  expect(observedClients()).toEqual([]);
});
it('keeps registries isolated and stamps them with the injected clock', () => {
  const a = createClientRegistry({ now: (): number => 111 });
  const b = createClientRegistry({ now: (): number => 222 });
  a.observe({ clientInfo: { name: 'only-a', version: '1' } });
  b.observe({ clientInfo: { name: 'only-b', version: '2' } });
  expect(a.list()).toEqual([{ name: 'only-a', version: '1', lastSeenAt: 111 }]);
  expect(b.list()).toEqual([{ name: 'only-b', version: '2', lastSeenAt: 222 }]);
  a.reset();
  expect([a.list(), b.list().length]).toEqual([[], 1]);
  expect(observedClients()).toEqual([]);
});
