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
  if (typeof value !== 'object' || value === null) throw new Error('Invalid request');
  const v = value as Partial<RpcRequest>;
  if (v.jsonrpc !== '2.0' || typeof v.method !== 'string')
    throw new Error('Invalid request');
  if (v.id !== undefined && typeof v.id !== 'number' && typeof v.id !== 'string')
    throw new Error('Invalid ID');
  return v as RpcRequest;
}
export function mcpReply(
  value: unknown,
  file: ProjectFile | undefined,
): object | undefined {
  const rpc = request(value);
  if (rpc.id === undefined) {
    if (rpc.method === 'notifications/initialized') return undefined;
    throw new Error('Unknown notification');
  }
  try {
    return { jsonrpc: '2.0', id: rpc.id, result: rpcResult(rpc, file) };
  } catch (error) {
    return {
      jsonrpc: '2.0',
      id: rpc.id,
      error: {
        code: -32601,
        message: error instanceof Error ? error.message : 'Request failed',
      },
    };
  }
}
function rpcResult(rpc: RpcRequest, file: ProjectFile | undefined): object {
  if (rpc.method === 'initialize') {
    observeClient(rpc.params);
    return {
      protocolVersion: negotiateMcpVersion(rpc.params?.protocolVersion),
      serverInfo: { name: 'Home', version: '0.0.0' },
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
  throw new Error('Unknown method');
}
function toolResult(name: string | undefined, file: ProjectFile | undefined): object {
  if (name === 'house_project' && !file)
    return {
      isError: true,
      content: [{ type: 'text', text: 'Open a project in Home first' }],
    };
  const data =
    name === 'house_project'
      ? { ...file, projectId: modelProjectId(), revision: modelRevision() }
      : name === 'house_assets'
        ? assetCatalog
        : name === 'house_building'
          ? {
              building: file?.building,
              projectId: modelProjectId(),
              revision: modelRevision(),
            }
          : undefined;
  if (!data) throw new Error('Unknown tool');
  return { content: [{ type: 'text', text: JSON.stringify(data) }] };
}

function invokeTool(rpc: RpcRequest, file: ProjectFile | undefined): object {
  assertToolPermission(rpc.params?.name ?? '');
  return (
    readToolResult(
      rpc.params?.name ?? '',
      rpc.params?.arguments,
      file,
      modelRevision() ?? 0,
    ) ?? toolResult(rpc.params?.name, file)
  );
}
