import { afterEach, expect, it, vi } from 'vitest';
import { createServer } from 'node:http';
import type { ProjectFile } from '@house/project-model';
import { createConnectionManager } from './connections';
import type { ConnectionManager } from './connections';
const managers: ConnectionManager[] = [];
function track(manager: ConnectionManager): ConnectionManager {
  managers.push(manager);
  return manager;
}
afterEach(async (): Promise<void> => {
  await Promise.all(managers.splice(0).map((manager) => manager.stop()));
});
async function freePort(): Promise<number> {
  const probe = createServer();
  await new Promise<void>((resolve) => {
    probe.listen(0, '127.0.0.1', resolve);
  });
  const address = probe.address();
  if (!address || typeof address === 'string') throw new Error('Port unavailable');
  await new Promise<void>((resolve) => {
    probe.close(() => {
      resolve();
    });
  });
  return address.port;
}
function project(name: string): string {
  return JSON.stringify({ version: 1, name, elements: [] });
}
function fakes(
  seen: (ProjectFile | undefined)[],
): Parameters<typeof createConnectionManager>[0] {
  return {
    handleMcp: (_request, response, _token, file): Promise<void> => {
      seen.push(file);
      response.end('ok');
      return Promise.resolve();
    },
    commandAccessEnabled: (): boolean => true,
    commandGrantScope: (): 'session' => 'session',
    clients: {
      list: () => [{ name: 'fake', version: '0', lastSeenAt: 1 }],
      reset: (): void => undefined,
    },
  };
}
function pair(): {
  a: ConnectionManager;
  b: ConnectionManager;
  seenA: (ProjectFile | undefined)[];
  seenB: (ProjectFile | undefined)[];
} {
  const seenA: (ProjectFile | undefined)[] = [];
  const seenB: (ProjectFile | undefined)[] = [];
  const a = track(createConnectionManager(fakes(seenA)));
  const b = track(createConnectionManager(fakes(seenB)));
  a.syncProject(project('A'));
  b.syncProject(project('B'));
  return { a, b, seenA, seenB };
}
it('keeps listener, token and request count independent per manager', async () => {
  const { a, b } = pair();
  const first = await a.start(await freePort());
  expect(b.status().running).toBe(false);
  await fetch(first.endpoint);
  await fetch(first.endpoint);
  const second = await b.start(await freePort());
  expect(second.token).not.toBe(first.token);
  expect([a.status().requests, b.status().requests]).toEqual([2, 0]);
  await a.stop();
  expect([a.status().running, b.status().running]).toEqual([false, true]);
});
it('hands each manager its own synced project to the handler', async () => {
  const { a, b, seenA, seenB } = pair();
  await fetch((await a.start(await freePort())).endpoint);
  await fetch((await b.start(await freePort())).endpoint);
  expect(seenA.map((file) => file?.name)).toEqual(['A']);
  expect(seenB.map((file) => file?.name)).toEqual(['B']);
});
it('uses injected collaborators for status and cleanup on stop', async () => {
  const setCommandAccess = vi.fn();
  const resetObservedClients = vi.fn();
  const resetAuthThrottle = vi.fn();
  const manager = track(
    createConnectionManager({
      ...fakes([]),
      setCommandAccess,
      clients: {
        list: () => [{ name: 'fake', version: '0', lastSeenAt: 1 }],
        reset: resetObservedClients,
      },
      auth: { resetThrottle: resetAuthThrottle },
    }),
  );
  expect(manager.status()).toMatchObject({
    writeEnabled: true,
    grantScope: 'session',
    clients: [{ name: 'fake' }],
  });
  await manager.stop();
  expect(setCommandAccess).toHaveBeenCalledWith(false);
  expect(resetObservedClients).toHaveBeenCalledOnce();
  expect(resetAuthThrottle).toHaveBeenCalledOnce();
});
it('rejects invalid input without touching state', async () => {
  const manager = track(createConnectionManager(fakes([])));
  expect((): void => {
    manager.syncProject(5);
  }).toThrow('Invalid project');
  await expect(manager.start(80)).rejects.toThrow('Port must be');
  expect(manager.status().running).toBe(false);
});
