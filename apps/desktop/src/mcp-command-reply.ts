import { applicationToolResult } from './mcp-app-results';
import { assertToolPermission } from './mcp-tool-access';
import { proposalResult } from './mcp-proposals';
import { namedWriteRequest } from './mcp-write-tools';
import { executeBuildingRequest } from './document-command-channel';
interface CommandRpc {
  id: string | number;
  name: string;
  arguments: unknown;
}
export async function mcpCommandReply(value: unknown): Promise<object | undefined> {
  const rpc = commandRpc(value);
  if (!rpc) return undefined;
  try {
    assertToolPermission(rpc.name);
    const result = await executeTool(rpc);
    if (result === undefined) return undefined;
    return { jsonrpc: '2.0', id: rpc.id, result: toolContent(result) };
  } catch (error) {
    return {
      jsonrpc: '2.0',
      id: rpc.id,
      result: {
        isError: true,
        content: [
          {
            type: 'text',
            text: error instanceof Error ? error.message : 'Model edit rejected',
          },
        ],
      },
    };
  }
}
function commandRpc(value: unknown): CommandRpc | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const rpc = value as {
    jsonrpc?: unknown;
    id?: unknown;
    method?: unknown;
    params?: { name?: unknown; arguments?: unknown };
  };
  if (rpc.method !== 'tools/call' || typeof rpc.params?.name !== 'string')
    return undefined;
  if (!rpc.params.name.startsWith('house_')) return undefined;
  if (rpc.jsonrpc !== '2.0' || !validRpcId(rpc.id))
    throw new Error('Invalid command RPC');
  return { id: rpc.id, name: rpc.params.name, arguments: rpc.params.arguments };
}
function validRpcId(value: unknown): value is string | number {
  return typeof value === 'string' || typeof value === 'number';
}
async function executeTool(rpc: CommandRpc): Promise<unknown> {
  const appResult = await applicationToolResult(rpc.name, rpc.arguments);
  if (appResult !== undefined) return appResult;
  const proposal = await proposalResult(rpc.name, rpc.arguments);
  if (proposal !== undefined) return proposal;
  const request =
    rpc.name === 'house_command'
      ? rpc.arguments
      : namedWriteRequest(rpc.name, rpc.arguments);
  if (request === undefined) return undefined;
  return executeBuildingRequest(request);
}
function toolContent(result: unknown): object {
  const error =
    typeof result === 'object' && result !== null && 'error' in result && !!result.error;
  return {
    isError: error,
    structuredContent: { data: result },
    content: [{ type: 'text', text: JSON.stringify(result) }],
  };
}
