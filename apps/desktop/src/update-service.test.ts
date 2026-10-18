import { afterEach, expect, it, vi } from 'vitest';
import { checkUpdates } from './update-service';
vi.mock('electron', (): object => ({ shell: { openExternal: vi.fn() } }));
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('checks and validates a publisher release manifest', async (): Promise<void> => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          version: '0.1.0',
          releaseURL: 'https://publisher.example/releases/1',
        }),
      ),
    ),
  );
  expect(await checkUpdates('https://publisher.example/manifest')).toHaveProperty(
    'version',
    '0.1.0',
  );
});
it('rejects insecure endpoints and invalid publisher data', async (): Promise<void> => {
  await expect(checkUpdates('http://publisher.example/manifest')).rejects.toThrow();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
  await expect(checkUpdates('https://publisher.example/manifest')).rejects.toThrow();
});
