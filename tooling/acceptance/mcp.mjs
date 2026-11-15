import net from 'node:net';
import { sleep } from './input.mjs';

/** A free loopback port for the app's MCP server. */
export async function freePort() {
  const server = net.createServer();
  await new Promise((done) => {
    server.listen(0, '127.0.0.1', done);
  });
  const { port } = server.address();
  await new Promise((done) => {
    server.close(done);
  });
  return port;
}
export function rpcBody(name, args, id = 1) {
  return JSON.stringify({
    jsonrpc: '2.0',
    id,
    method: 'tools/call',
    params: { name, arguments: args },
  });
}
/** The parts of a tools/call reply a check needs: error flag and code, receipt or data. */
export function parseReply(status, body) {
  const result = body.result ?? {};
  const structured = result.structuredContent ?? {};
  return {
    status,
    isError: result.isError === true || body.error !== undefined,
    errorCode: structured.errorCode,
    structured,
    data: structured.data,
    text: result.content?.[0]?.text ?? body.error?.message ?? '',
  };
}
/** One authenticated tools/call over HTTP with the bearer token, as an MCP client sends it. */
export async function callTool(connection, name, args = {}, send = fetch) {
  const response = await send(connection.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${connection.token}`,
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: rpcBody(name, args),
  });
  return parseReply(response.status, await response.json());
}
/** Starts the app's MCP server through the renderer bridge; returns endpoint and token. */
export async function startMcp(client, port) {
  const status = await client.evaluate(
    `window.houseDesktop.startConnection(${String(port)})`,
  );
  return { endpoint: status.endpoint, token: status.token };
}
export function mcpStatus(client) {
  return client.evaluate('window.houseDesktop.connectionStatus()');
}
/** The project write grant, as the Settings > Connections button sets it. */
export function grantProject(client) {
  return client.evaluate(
    `window.houseDesktop.setCommandGrant('project').then(() => window.houseDesktop.connectionStatus())`,
  );
}
export function revokeGrant(client) {
  return client.evaluate(
    `window.houseDesktop.setCommandAccess(false).then(() => window.houseDesktop.connectionStatus())`,
  );
}
export function stopMcp(client) {
  return client.evaluate('window.houseDesktop.stopConnection()');
}
/** Polls `read` until `accept(value)` is true (the persisted library lags the store). */
export async function waitFor(read, accept, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  let value = await read();
  while (!accept(value) && Date.now() < deadline) {
    await sleep(150);
    value = await read();
  }
  return value;
}
