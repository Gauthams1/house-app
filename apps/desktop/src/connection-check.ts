import type { ConnectionCheck, McpToolSummary } from '@house/desktop-bridge';
import { parseConnectionCheck } from '@house/desktop-bridge';
import { connectionStatus } from './connections';
export async function checkConnection(): Promise<ConnectionCheck> {
  const status = connectionStatus();
  if (!status.running) throw new Error('Enable local MCP before checking it.');
  const initialized = await call(status, 'initialize');
  const listed = await call(status, 'tools/list');
  const protocolVersion = initialized['protocolVersion'];
  const tools = Array.isArray(listed['tools']) ? listed['tools'].map(summarize) : [];
  return parseConnectionCheck({ protocolVersion, tools });
}
async function call(
  status: { endpoint: string; token: string },
  method: string,
): Promise<Record<string, unknown>> {
  const response = await fetch(status.endpoint, {
    method: 'POST',
    signal: AbortSignal.timeout(3000),
    headers: {
      Authorization: `Bearer ${status.token}`,
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method,
      ...(method === 'initialize'
        ? {
            params: {
              protocolVersion: '2025-11-25',
              capabilities: {},
              clientInfo: { name: 'House connection check', version: '1' },
            },
          }
        : {}),
    }),
  });
  if (!response.ok)
    throw new Error(`MCP check failed (HTTP ${String(response.status)}).`);
  const data: unknown = await response.json();
  if (
    !data ||
    typeof data !== 'object' ||
    !('result' in data) ||
    !data.result ||
    typeof data.result !== 'object'
  )
    throw new Error('MCP returned an invalid response.');
  return data.result as Record<string, unknown>;
}
function summarize(value: unknown): McpToolSummary {
  if (!value || typeof value !== 'object') throw new Error('Invalid tool metadata');
  const t = value as {
    name?: unknown;
    description?: unknown;
    annotations?: { readOnlyHint?: unknown };
  };
  if (typeof t.name !== 'string') throw new Error('Invalid tool name');
  return {
    name: t.name,
    description: typeof t.description === 'string' ? t.description : '',
    readOnly: t.annotations?.readOnlyHint === true,
  };
}
