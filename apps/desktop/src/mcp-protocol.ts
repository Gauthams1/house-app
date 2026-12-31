import { appTools } from './mcp-app-tools';
import { assertToolPermission, toolPermitted } from './mcp-tool-access';
import { negotiateMcpVersion } from './mcp-versions';
import { observeClient } from './mcp-clients';
import { proposalTools } from './mcp-proposals';
import { writeTools } from './mcp-write-tools';
import { readTools } from './mcp-read-tools';
import { readToolResult } from './mcp-read-results';
import { modelRevision, modelProjectId } from './document-command-channel';
import { commandTool } from './mcp-tool-schema';
import { serverInstructions } from './mcp-write-docs';
import {
  RpcError,
  ToolError,
  rpcCodes,
  rpcErrorBody,
  toolError,
  toolErrorResult,
} from './mcp-errors';
import { assetCatalog } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
interface RpcRequest {
  jsonrpc: '2.0';
  id?: string | number;
  method: string;
  params?: { name?: string; protocolVersion?: string; arguments?: unknown };
}
const legacyDescriptions: Record<string, string> = {
  house_project:
    'Compatibility alias of house_get_project: the complete active project in metres ' +
    'plus projectId and revision. Requires every read category.',
  house_assets:
    'Compatibility alias of house_list_assets: the full local asset and material ' +
    'catalog. Prefer house_list_assets or house_get_asset to search.',
  house_building:
    'Compatibility alias of house_get_building: plot, footprint and levels (metres) ' +
    'plus projectId and revision.',
};
function request(value: unknown): RpcRequest {
  const v = (
    typeof value === 'object' && value !== null ? value : {}
  ) as Partial<RpcRequest>;
  if (v.jsonrpc !== '2.0' || typeof v.method !== 'string')
    throw new RpcError(
      rpcCodes.invalidRequest,
      'Invalid request: expected {"jsonrpc":"2.0","method":string,"id"?:string|number}.',
    );
  if (v.id !== undefined && typeof v.id !== 'number' && typeof v.id !== 'string')
    throw new RpcError(
      rpcCodes.invalidRequest,
      'Invalid request: id must be a string or number.',
    );
  return v as RpcRequest;
}
export function mcpReply(
  value: unknown,
  file: ProjectFile | undefined,
): object | undefined {
  let rpc: RpcRequest;
  try {
    rpc = request(value);
  } catch (error) {
    return { jsonrpc: '2.0', id: null, error: rpcErrorBody(error) };
  }
  // A notification never gets a response, known or not.
  if (rpc.id === undefined) return undefined;
  try {
    return { jsonrpc: '2.0', id: rpc.id, result: rpcResult(rpc, file) };
  } catch (error) {
    return { jsonrpc: '2.0', id: rpc.id, error: rpcErrorBody(error) };
  }
}
function rpcResult(rpc: RpcRequest, file: ProjectFile | undefined): object {
  if (rpc.method === 'initialize') {
    observeClient(rpc.params);
    return {
      protocolVersion: negotiateMcpVersion(rpc.params?.protocolVersion),
      serverInfo: { name: 'Home', version: process.env['HOME_VERSION'] ?? 'unknown' },
      capabilities: { tools: {} },
      instructions: serverInstructions,
    };
  }
  if (rpc.method === 'ping') return {};
  if (rpc.method === 'tools/list')
    return {
      tools: [
        ...Object.entries(legacyDescriptions).map(([name, description]): object => ({
          name,
          description,
          inputSchema: { type: 'object', properties: {}, additionalProperties: false },
          annotations: {
            readOnlyHint: true,
            destructiveHint: false,
            openWorldHint: false,
          },
        })),
        ...appTools,
        commandTool,
        ...readTools,
        ...writeTools,
        ...proposalTools,
      ].filter((tool) => toolPermitted((tool as { name: string }).name)),
    };
  if (rpc.method === 'tools/call') return invokeTool(rpc, file);
  throw new RpcError(rpcCodes.methodNotFound, `Method not found: ${rpc.method}.`);
}
const toolData: Record<string, (file: ProjectFile | undefined) => unknown> = {
  house_project: (file) => ({
    ...file,
    projectId: modelProjectId(),
    revision: modelRevision(),
  }),
  house_assets: () => assetCatalog,
  house_building: (file) => ({
    building: file?.building,
    projectId: modelProjectId(),
    revision: modelRevision(),
  }),
};
function toolResult(name: string, file: ProjectFile | undefined): object {
  if (name === 'house_project' && !file)
    return toolErrorResult(
      toolError({
        code: 'UNAVAILABLE',
        message: 'Open a project in Home first.',
        hint: 'Ask the user to open one, or call house_open_project.',
      }),
    );
  const build = Object.hasOwn(toolData, name) ? toolData[name] : undefined;
  const data = build?.(file);
  if (!data) throw toolError({ code: 'NOT_FOUND', message: `Unknown tool ${name}.` });
  return { content: [{ type: 'text', text: JSON.stringify(data) }] };
}

function invokeTool(rpc: RpcRequest, file: ProjectFile | undefined): object {
  const { name, arguments: args } = toolCall(rpc);
  try {
    assertToolPermission(name);
  } catch (error) {
    if (error instanceof ToolError && error.detail.code !== 'NOT_FOUND')
      return toolErrorResult(error);
    throw error;
  }
  return readToolResult(name, args, file, modelRevision() ?? 0) ?? toolResult(name, file);
}
function toolCall(rpc: RpcRequest): { name: string; arguments: unknown } {
  const { name, arguments: args } = rpc.params ?? {};
  if (typeof name !== 'string' || !name)
    throw new RpcError(
      rpcCodes.invalidParams,
      'Invalid params: tools/call needs a string "name".',
    );
  if (
    args !== undefined &&
    (typeof args !== 'object' || args === null || Array.isArray(args))
  )
    throw new RpcError(
      rpcCodes.invalidParams,
      'Invalid params: "arguments" must be an object.',
    );
  return { name, arguments: args };
}
