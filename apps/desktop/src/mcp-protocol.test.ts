import { expect, it } from 'vitest';
import { mcpReply } from './mcp-protocol';
import { httpStatus } from './mcp-http';
import { IncomingMessage } from 'node:http';
import { Socket } from 'node:net';
function request(
  authorization = 'Bearer fixture-token',
  origin?: string,
): IncomingMessage {
  const socket = new Socket();
  Object.defineProperty(socket, 'localPort', { value: 4100 });
  const value = new IncomingMessage(socket);
  value.method = 'POST';
  value.url = '/mcp';
  value.headers = {
    authorization,
    host: '127.0.0.1:4100',
    ...(origin ? { origin } : {}),
    accept: 'application/json, text/event-stream',
    'content-type': 'application/json',
    'mcp-protocol-version': '2025-11-25',
  };
  return value;
}
it('supports initialization, tool discovery and notification acknowledgment', (): void => {
  expect(
    mcpReply({ jsonrpc: '2.0', id: 1, method: 'initialize' }, undefined),
  ).toHaveProperty('result.protocolVersion', '2025-11-25');
  expect(
    mcpReply({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, undefined),
  ).toHaveProperty('result.tools');
  expect(
    mcpReply({ jsonrpc: '2.0', method: 'notifications/initialized' }, undefined),
  ).toBeUndefined();
});
it('tells an assistant the version that the build hands in', (): void => {
  const version = process.env['HOME_VERSION'];
  expect(version).toMatch(/^\d+\.\d+\.\d+/);
  expect(
    mcpReply({ jsonrpc: '2.0', id: 1, method: 'initialize' }, undefined),
  ).toHaveProperty('result.serverInfo', { name: 'Home', version });
});
it('reads active geometry and refuses nonexistent or write tools', (): void => {
  const file = { version: 1 as const, name: 'Fixture', elements: [] };
  expect(
    mcpReply(
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'house_project' } },
      file,
    ),
  ).toHaveProperty('result.content');
  expect(
    mcpReply(
      { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'delete_element' } },
      file,
    ),
  ).toHaveProperty('error');
});
it('rejects missing authorization, hostile origins and unsupported versions', (): void => {
  expect(httpStatus(request(''), 'fixture-token')).toBe(401);
  expect(
    httpStatus(
      request('Bearer fixture-token', 'https://hostile.example'),
      'fixture-token',
    ),
  ).toBe(403);
  const unsupported = request();
  unsupported.headers['mcp-protocol-version'] = 'other';
  expect(httpStatus(unsupported, 'fixture-token')).toBe(400);
  expect(httpStatus(request(), 'fixture-token')).toBe(200);
});
