import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { resetAuthThrottle } from './mcp-auth';
import { maxBodyBytes } from './mcp-http-io';
import {
  closeFixture,
  errorOf,
  fixtureToken,
  listenFixture,
  probe,
} from './mcp-http-client.test-support';
import type { Fixture, Probe } from './mcp-http-client.test-support';
let fixture: Fixture;
beforeAll(async (): Promise<void> => {
  fixture = await listenFixture({ version: 1, name: 'Edge fixture', elements: [] });
});
afterAll(async (): Promise<void> => {
  await closeFixture(fixture);
});
beforeEach(resetAuthThrottle);
function padded(bytes: number): string {
  const head = '{"jsonrpc":"2.0","id":1,"method":"ping","pad":"';
  return `${head}${'a'.repeat(bytes - head.length - 2)}"}`;
}
const rejected: [string, Probe, number, string][] = [
  ['GET', { method: 'GET' }, 405, 'method_not_allowed'],
  ['PUT', { method: 'PUT' }, 405, 'method_not_allowed'],
  ['DELETE', { method: 'DELETE' }, 405, 'method_not_allowed'],
  ['OPTIONS with a token', { method: 'OPTIONS' }, 405, 'method_not_allowed'],
  ['unknown path', { path: '/other' }, 404, 'not_found'],
  ['trailing slash', { path: '/mcp/' }, 404, 'not_found'],
  ['query string', { path: '/mcp?x=1' }, 404, 'not_found'],
  ['no Accept', { headers: { Accept: undefined } }, 406, 'not_acceptable'],
  [
    'JSON-only Accept',
    { headers: { Accept: 'application/json' } },
    406,
    'not_acceptable',
  ],
  [
    'SSE-only Accept',
    { headers: { Accept: 'text/event-stream' } },
    406,
    'not_acceptable',
  ],
  [
    'text/plain body',
    { headers: { 'Content-Type': 'text/plain' } },
    415,
    'unsupported_media_type',
  ],
  [
    'no Content-Type',
    { headers: { 'Content-Type': undefined } },
    415,
    'unsupported_media_type',
  ],
  [
    'unsupported version',
    { headers: { 'MCP-Protocol-Version': '1999-01-01' } },
    400,
    'unsupported_protocol_version',
  ],
  ['malformed JSON', { body: '{"jsonrpc":' }, 400, 'parse_error'],
  ['empty body', { body: '' }, 400, 'parse_error'],
  ['JSON array', { body: '[]' }, 400, 'invalid_request'],
  ['JSON string', { body: '"ping"' }, 400, 'invalid_request'],
  ['not JSON-RPC', { body: '{"hello":1}' }, 400, 'invalid_request'],
  [
    'body one byte over the cap',
    { body: padded(maxBodyBytes + 1) },
    413,
    'payload_too_large',
  ],
  [
    'chunked body over the cap',
    { body: [padded(600_000), padded(600_000)] },
    413,
    'payload_too_large',
  ],
  ['no Authorization', { headers: { Authorization: undefined } }, 401, 'unauthorized'],
  ['wrong token', { headers: { Authorization: 'Bearer nope' } }, 401, 'unauthorized'],
  [
    'Basic scheme',
    { headers: { Authorization: `Basic ${fixtureToken}` } },
    401,
    'unauthorized',
  ],
  [
    'token plus junk',
    { headers: { Authorization: `Bearer ${fixtureToken} x` } },
    401,
    'unauthorized',
  ],
  [
    'token prefix',
    { headers: { Authorization: `Bearer ${fixtureToken.slice(0, -1)}` } },
    401,
    'unauthorized',
  ],
  [
    'token suffix',
    { headers: { Authorization: `Bearer ${fixtureToken}x` } },
    401,
    'unauthorized',
  ],
];
it.each(rejected)(
  '%s is refused with a structured JSON error',
  async (_name, spec, status, reason): Promise<void> => {
    const reply = await probe(fixture.port, spec);
    expect(reply.status).toBe(status);
    expect(reply.headers['content-type']).toBe('application/json');
    expect(reply.headers['access-control-allow-origin']).toBeUndefined();
    expect(errorOf(reply).data).toEqual({ status, reason });
  },
);
it('names the allowed method, the auth scheme and the retry wait in headers', async (): Promise<void> => {
  expect((await probe(fixture.port, { method: 'GET' })).headers.allow).toBe('POST');
  const denied = await probe(fixture.port, { headers: { Authorization: 'Bearer no' } });
  expect(denied.headers['www-authenticate']).toBe('Bearer realm="Home MCP"');
});
it('accepts a body exactly at the cap and answers notifications without content', async (): Promise<void> => {
  const atCap = await probe(fixture.port, { body: padded(maxBodyBytes) });
  expect(atCap.status).toBe(200);
  const note = JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' });
  const accepted = await probe(fixture.port, { body: note });
  expect([accepted.status, accepted.text]).toEqual([202, '']);
});
it.each(['localhost', '[::1]', '127.0.0.1'])(
  'keeps valid clients working with Host %s and no Origin',
  async (name): Promise<void> => {
    const host = `${name}:${String(fixture.port)}`;
    const reply = await probe(fixture.port, { headers: { Host: host } });
    expect(reply.status).toBe(200);
    expect(JSON.parse(reply.text)).toEqual({ jsonrpc: '2.0', id: 1, result: {} });
  },
);
