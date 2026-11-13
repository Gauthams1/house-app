import { applicationToolResult } from './mcp-app-results';
import { assertToolPermission } from './mcp-tool-access';
import { proposalResult } from './mcp-proposals';
import { namedWriteRequest } from './mcp-write-tools';
import { executeBuildingRequest } from './document-command-channel';
import {
  RpcError,
  rpcCodes,
  rpcErrorBody,
  toolErrorFrom,
  toolErrorResult,
} from './mcp-errors';
interface CommandRpc {
  id: string | number;
  name: string;
  arguments: unknown;
}
export async function mcpCommandReply(value: unknown): Promise<object | undefined> {
  try {
    const rpc = commandRpc(value);
    return rpc ? await runTool(rpc) : undefined;
  } catch (error) {
    return { jsonrpc: '2.0', id: null, error: rpcErrorBody(error) };
  }
}
async function runTool(rpc: CommandRpc): Promise<object | undefined> {
  try {
    assertToolPermission(rpc.name);
    const result = await executeTool(rpc);
    if (result === undefined) return undefined;
    return { jsonrpc: '2.0', id: rpc.id, result: toolContent(result) };
  } catch (error) {
    const failure = toolErrorFrom(error, rpc.name, rpc.arguments);
    return { jsonrpc: '2.0', id: rpc.id, result: toolErrorResult(failure) };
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
    throw new RpcError(
      rpcCodes.invalidRequest,
      'Invalid request: tools/call needs jsonrpc "2.0" and a string or number id.',
    );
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
  const failed = typeof result === 'object' && result !== null && 'error' in result;
  const error = failed && !!result.error;
  const code = error && 'errorCode' in result ? { errorCode: result.errorCode } : {};
  return {
    isError: error,
    structuredContent: { data: result, ...code },
    content: [{ type: 'text', text: JSON.stringify(result) }],
  };
}
