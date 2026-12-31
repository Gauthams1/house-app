import { expect, it } from 'vitest';
import {
  callTool,
  freePort,
  parseReply,
  rpcBody,
  serverInfo,
  startMcp,
  waitFor,
} from './mcp.mjs';

const connection = { endpoint: 'http://127.0.0.1:1234/mcp', token: 'tok' };
const reply =
  (body, status = 200) =>
  () =>
    Promise.resolve({ status, json: () => Promise.resolve(body) });

it('builds a JSON-RPC tools/call body', () => {
  expect(JSON.parse(rpcBody('house_get_plot', { a: 1 }, 7))).toEqual({
    jsonrpc: '2.0',
    id: 7,
    method: 'tools/call',
    params: { name: 'house_get_plot', arguments: { a: 1 } },
  });
});
it('sends the bearer token and the MCP content negotiation headers', async () => {
  const seen = [];
  const send = (url, init) => {
    seen.push({ url, init });
    return reply({ result: { structuredContent: { data: { ok: true } } } })();
  };
  const out = await callTool(connection, 'house_get_building', {}, send);
  expect(seen[0].url).toBe(connection.endpoint);
  expect(seen[0].init.method).toBe('POST');
  expect(seen[0].init.headers.Authorization).toBe('Bearer tok');
  expect(seen[0].init.headers.Accept).toContain('text/event-stream');
  expect(out).toMatchObject({ status: 200, isError: false, data: { ok: true } });
});
it('reads what the app says about itself', async () => {
  const info = { name: 'Home', version: '4.5.6' };
  const send = reply({ result: { serverInfo: info } });
  expect(await serverInfo(connection, send)).toEqual(info);
});
it('reads a typed tool error and a JSON-RPC error', () => {
  const typed = parseReply(200, {
    result: {
      isError: true,
      structuredContent: { errorCode: 'STALE_REVISION', currentRevision: 9 },
      content: [{ type: 'text', text: 'STALE_REVISION: sent 3' }],
    },
  });
  expect(typed).toMatchObject({
    isError: true,
    errorCode: 'STALE_REVISION',
    text: 'STALE_REVISION: sent 3',
  });
  expect(typed.structured.currentRevision).toBe(9);
  const rpc = parseReply(200, { error: { code: -32602, message: 'bad params' } });
  expect(rpc).toMatchObject({ isError: true, errorCode: undefined, text: 'bad params' });
});
it('returns a free port and starts the server through the renderer bridge', async () => {
  const port = await freePort();
  expect(port).toBeGreaterThan(1023);
  const calls = [];
  const client = {
    evaluate: (expression) => {
      calls.push(expression);
      return Promise.resolve({ endpoint: 'http://127.0.0.1:5555/mcp', token: 't' });
    },
  };
  expect(await startMcp(client, 5555)).toEqual({
    endpoint: 'http://127.0.0.1:5555/mcp',
    token: 't',
  });
  expect(calls).toEqual(['window.houseDesktop.startConnection(5555)']);
});
it('polls until the value is accepted or the deadline passes', async () => {
  let n = 0;
  expect(
    await waitFor(
      () => Promise.resolve((n += 1)),
      (v) => v >= 3,
      2000,
    ),
  ).toBe(3);
  expect(
    await waitFor(
      () => Promise.resolve(0),
      (v) => v > 0,
      200,
    ),
  ).toBe(0);
});
