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
import { assetCatalog } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
interface RpcRequest {
  jsonrpc: '2.0';
  id?: string | number;
  method: string;
  params?: { name?: string; protocolVersion?: string; arguments?: unknown };
}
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
      serverInfo: { name: 'House', version: '0.0.0' },
      capabilities: { tools: {} },
      instructions:
        'Use house_get_app_state and house_list_projects to navigate the app and select projects. App commands use the app revision; model commands use the document revision. Saved category permissions apply to every call. Model edits additionally require a project or local-session grant and use Undo.',
    };
  }
  if (rpc.method === 'ping') return {};
  if (rpc.method === 'tools/list')
    return {
      tools: [
        ...['house_project', 'house_assets', 'house_building'].map((name): object => ({
          name,
          description:
            name === 'house_project'
              ? 'Read active project geometry in metres'
              : name === 'house_building'
                ? 'Read plot, footprint, levels and current revision'
                : 'Read asset catalog and availability',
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
      content: [{ type: 'text', text: 'Open a project in House first' }],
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
