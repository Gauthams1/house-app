import { supportedMcpVersion } from './mcp-versions';
import { mcpCommandReply } from './mcp-command-reply';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { mcpReply } from './mcp-protocol';
import { rpcCodes } from './mcp-errors';
import { authProblem } from './mcp-auth';
import {
  invalidRequest,
  problem,
  readJsonBody,
  sendProblem,
  TransportError,
} from './mcp-http-io';
import type { TransportProblem } from './mcp-http-io';
import type { ProjectFile } from '@house/project-model';
export async function handleMcp(
  request: IncomingMessage,
  response: ServerResponse,
  token: string,
  file: ProjectFile | undefined,
): Promise<void> {
  const issue = requestProblem(request, token);
  if (issue) {
    sendProblem(response, issue);
    return;
  }
  await replyRpc(request, response, file);
}
export function requestProblem(
  request: IncomingMessage,
  token: string,
): TransportProblem | undefined {
  return authProblem(request, token) ?? routeProblem(request) ?? contentProblem(request);
}
export function httpStatus(request: IncomingMessage, token: string): number {
  return requestProblem(request, token)?.status ?? 200;
}
function routeProblem(request: IncomingMessage): TransportProblem | undefined {
  if (request.url !== '/mcp')
    return problem(404, 'not_found', 'Only /mcp is served here.');
  if (request.method !== 'POST')
    return problem(405, 'method_not_allowed', 'Use POST for MCP requests.', {
      Allow: 'POST',
    });
  const version = request.headers['mcp-protocol-version'];
  if (version && !supportedMcpVersion(version))
    return problem(
      400,
      'unsupported_protocol_version',
      'Unsupported MCP-Protocol-Version.',
    );
  return undefined;
}
function contentProblem(request: IncomingMessage): TransportProblem | undefined {
  const accept = request.headers.accept ?? '';
  if (!accept.includes('application/json') || !accept.includes('text/event-stream'))
    return problem(
      406,
      'not_acceptable',
      'Accept must list application/json and text/event-stream.',
    );
  if (!request.headers['content-type']?.includes('application/json'))
    return problem(
      415,
      'unsupported_media_type',
      'Content-Type must be application/json.',
    );
  return undefined;
}
// mcpReply reports a body that is not a JSON-RPC message as a -32600 reply with a null
// id; over HTTP that is a 400, in the same JSON-RPC-shaped body as other refusals.
function isInvalidRequest(result: object): boolean {
  const reply = result as { id?: unknown; error?: { code?: number } };
  return reply.id === null && reply.error?.code === rpcCodes.invalidRequest;
}
function sendResult(response: ServerResponse, result: object | undefined): void {
  if (!result) {
    response.writeHead(202).end();
    return;
  }
  if (isInvalidRequest(result)) {
    sendProblem(response, invalidRequest);
    return;
  }
  response
    .writeHead(200, { 'Content-Type': 'application/json' })
    .end(JSON.stringify(result));
}
async function replyRpc(
  request: IncomingMessage,
  response: ServerResponse,
  file: ProjectFile | undefined,
): Promise<void> {
  try {
    const body = await readJsonBody(request);
    sendResult(response, (await mcpCommandReply(body)) ?? mcpReply(body, file));
  } catch (error) {
    sendProblem(
      response,
      error instanceof TransportError ? error.problem : invalidRequest,
    );
  }
}
