import { connect } from 'node:net';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from 'vitest';
import { commandDeliverySchema } from '@house/project-model';
import {
  acknowledgeCommand,
  setCommandAccess,
  syncWorkspace,
} from './document-command-channel';
import { resetAuthThrottle } from './mcp-auth';
import {
  closeFixture,
  errorOf,
  fixtureToken,
  listenFixture,
  probe,
} from './mcp-http-client.test-support';
import type { Fixture } from './mcp-http-client.test-support';
let fixture: Fixture;
const delivered: string[] = [];
const file = { version: 1 as const, name: 'Rebinding fixture', elements: [] };
beforeAll(async (): Promise<void> => {
  fixture = await listenFixture(file);
});
afterAll(async (): Promise<void> => {
  await closeFixture(fixture);
});
beforeEach((): void => {
  resetAuthThrottle();
  delivered.length = 0;
  syncWorkspace(
    JSON.stringify({ file, projectId: 'rebinding', revision: 4, readOnly: false }),
    (text): void => {
      delivered.push(commandDeliverySchema.parse(JSON.parse(text)).id);
    },
  );
  setCommandAccess(true);
});
afterEach((): void => {
  setCommandAccess(false);
});
const at = (name: string): string => `${name}:${String(fixture.port)}`;
const rebinding: [string, Record<string, string>, string][] = [
  ['foreign Host', { Host: '{evil}:{port}' }, 'host_not_allowed'],
  ['Host without a port', { Host: '127.0.0.1' }, 'host_not_allowed'],
  ['Host with another port', { Host: 'localhost:1' }, 'host_not_allowed'],
  ['loopback name as subdomain', { Host: '127.0.0.1.{evil}:{port}' }, 'host_not_allowed'],
  [
    'rebound page (foreign Host and Origin)',
    { Host: '{evil}:{port}', Origin: 'http://{evil}:{port}' },
    'host_not_allowed',
  ],
  ['cross-site Origin', { Origin: 'https://{evil}' }, 'origin_not_allowed'],
  [
    'Origin naming this listener',
    { Origin: 'http://localhost:{port}' },
    'origin_not_allowed',
  ],
  [
    'Origin without port (was accepted)',
    { Origin: 'http://localhost' },
    'origin_not_allowed',
  ],
  [
    'other localhost port (was accepted)',
    { Origin: 'http://localhost:5173' },
    'origin_not_allowed',
  ],
  ['opaque Origin', { Origin: 'null' }, 'origin_not_allowed'],
  ['extension Origin', { Origin: 'chrome-extension://abcdef' }, 'origin_not_allowed'],
  ['blank Origin', { Origin: ' ' }, 'origin_not_allowed'],
];
function filled(headers: Record<string, string>): Record<string, string> {
  const fill = (text: string): string =>
    text.replaceAll('{evil}', 'evil.example').replaceAll('{port}', String(fixture.port));
  return Object.fromEntries(Object.entries(headers).map(([k, v]) => [k, fill(v)]));
}
it.each(rebinding)(
  'refuses a request with the valid token: %s',
  async (_name, headers, reason): Promise<void> => {
    const reply = await probe(fixture.port, { headers: filled(headers) });
    expect(reply.status).toBe(403);
    expect(errorOf(reply).data.reason).toBe(reason);
    expect(reply.text).not.toContain('evil.example');
  },
);
it('never delivers a model write for a rebinding request that holds the token', async (): Promise<void> => {
  const write = JSON.stringify({
    jsonrpc: '2.0',
    id: 7,
    method: 'tools/call',
    params: {
      name: 'house_command',
      arguments: { revision: 4, command: { type: 'new', upper: 0, basements: 0 } },
    },
  });
  const hostile = await probe(fixture.port, {
    body: write,
    headers: { Origin: 'https://evil.example' },
  });
  expect([hostile.status, delivered]).toEqual([403, []]);
  const wrongHost = await probe(fixture.port, {
    body: write,
    headers: { Host: at('evil.example') },
  });
  expect([wrongHost.status, delivered]).toEqual([403, []]);
  const allowed = probe(fixture.port, { body: write });
  await expect.poll(() => delivered.length).toBe(1);
  acknowledgeCommand(JSON.stringify({ id: delivered[0], revision: 5, error: '' }));
  expect((await allowed).status).toBe(200);
});
it('answers a browser preflight with a refusal and no CORS permission', async (): Promise<void> => {
  const reply = await probe(fixture.port, {
    method: 'OPTIONS',
    headers: {
      Authorization: undefined,
      Origin: 'https://evil.example',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'authorization,content-type',
    },
    body: '',
  });
  expect(reply.status).toBe(403);
  expect(
    Object.keys(reply.headers).filter((name) => name.startsWith('access-control')),
  ).toEqual([]);
});
it('counts only bad tokens toward the throttle, never rebinding rejections', async (): Promise<void> => {
  for (let index = 0; index < 30; index += 1)
    expect(
      (await probe(fixture.port, { headers: { Origin: 'https://evil.example' } })).status,
    ).toBe(403);
  expect((await probe(fixture.port)).status).toBe(200);
});
it('throttles repeated bad tokens but never refuses the valid token', async (): Promise<void> => {
  const bad = { headers: { Authorization: 'Bearer wrong' } };
  const statuses: number[] = [];
  for (let index = 0; index < 22; index += 1)
    statuses.push((await probe(fixture.port, bad)).status);
  expect(statuses.slice(0, 20).every((status) => status === 401)).toBe(true);
  expect(statuses.slice(20)).toEqual([429, 429]);
  const limited = await probe(fixture.port, bad);
  expect(Number(limited.headers['retry-after'])).toBeGreaterThan(0);
  expect(errorOf(limited).data.reason).toBe('too_many_failures');
  expect(
    (await probe(fixture.port, { headers: { Authorization: `Bearer ${fixtureToken}` } }))
      .status,
  ).toBe(200);
});
function http10(port: number, headers: string[]): Promise<string> {
  return new Promise((resolve, reject): void => {
    const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' });
    const lines = [
      'POST /mcp HTTP/1.0',
      ...headers,
      `Content-Length: ${String(body.length)}`,
      '',
      body,
    ];
    const socket = connect(port, '127.0.0.1', (): void => {
      socket.write(lines.join('\r\n'));
    });
    let text = '';
    socket.on('data', (chunk): void => {
      text += String(chunk);
    });
    socket.on('close', (): void => {
      resolve(text);
    });
    socket.on('error', reject);
  });
}
it('refuses an HTTP/1.0 request with no Host header even with the valid token', async (): Promise<void> => {
  const common = [
    `Authorization: Bearer ${fixtureToken}`,
    'Accept: application/json, text/event-stream',
    'Content-Type: application/json',
  ];
  expect(await http10(fixture.port, common)).toMatch(/^HTTP\/1\.1 403 /);
  expect(await http10(fixture.port, [...common, `Host: ${at('127.0.0.1')}`])).toMatch(
    /^HTTP\/1\.1 200 /,
  );
});
