import type { ZodError } from 'zod';
import { flattenZodError } from './mcp-zod-errors';
export type ToolErrorCode =
  | 'STALE_REVISION'
  | 'INVALID_ARGUMENTS'
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'WRITE_BUSY'
  | 'WRITE_DISABLED'
  | 'PROJECT_CHANGED'
  | 'UNAVAILABLE'
  | 'COMMAND_REJECTED'
  | 'DELIVERY_UNCONFIRMED'
  | 'TOOL_FAILED';
export interface ToolErrorDetail {
  code: ToolErrorCode;
  message: string;
  hint?: string;
  valid?: string[];
  data?: Record<string, unknown>;
}
// Error text stays one readable sentence group; `detail` carries the machine fields.
export class ToolError extends Error {
  readonly detail: ToolErrorDetail;
  constructor(detail: ToolErrorDetail) {
    super([detail.message, detail.hint].filter(Boolean).join(' '));
    this.name = 'ToolError';
    this.detail = detail;
  }
}
export function toolError(detail: ToolErrorDetail): ToolError {
  return new ToolError(detail);
}
export type RevisionKind = 'document' | 'app';
export function staleRevision(kind: RevisionKind, sent: number, now: number): ToolError {
  const document = kind === 'document';
  const read = document ? 'house_get_building' : 'house_get_app_state';
  const label = document ? 'Stale revision' : 'Stale app revision';
  return toolError({
    code: 'STALE_REVISION',
    message: `${label}: you sent ${String(sent)} but the ${kind} revision is now ${String(now)}.`,
    hint:
      `Re-read with ${read} (current revision ${String(now)}), check your change ` +
      `still applies, then retry with revision ${String(now)}.` +
      (document ? '' : ' This is the app revision, not the document revision.'),
    data: { currentRevision: now, revisionKind: kind, readWith: read },
  });
}
export function isZodError(error: unknown): error is ZodError {
  return error instanceof Error && error.name === 'ZodError' && 'issues' in error;
}
export function invalidArguments(
  tool: string,
  error: ZodError,
  input: unknown,
): ToolError {
  const { lines, valid } = flattenZodError(error, input);
  return toolError({
    code: 'INVALID_ARGUMENTS',
    message: `Invalid arguments for ${tool}: ${lines.join('; ')}.`,
    hint: 'Fix these fields and retry; the full schema is in tools/list.',
    ...(valid ? { valid } : {}),
  });
}
export function toolErrorFrom(error: unknown, tool: string, input: unknown): ToolError {
  if (error instanceof ToolError) return error;
  if (isZodError(error)) return invalidArguments(tool, error, input);
  const text = error instanceof Error ? error.message : 'Tool call failed.';
  return toolError({
    code: /^Stale\b/.test(text) ? 'STALE_REVISION' : 'TOOL_FAILED',
    message: text,
  });
}
export function toolErrorResult(error: ToolError): object {
  const { code, message, hint, valid, data } = error.detail;
  return {
    isError: true,
    structuredContent: {
      errorCode: code,
      message,
      ...(hint ? { hint } : {}),
      ...(valid ? { valid } : {}),
      ...data,
    },
    content: [{ type: 'text', text: `${code}: ${error.message}` }],
  };
}
export const rpcCodes = {
  invalidRequest: -32600,
  methodNotFound: -32601,
  invalidParams: -32602,
  internal: -32603,
} as const;
export class RpcError extends Error {
  readonly rpcCode: number;
  constructor(rpcCode: number, message: string) {
    super(message);
    this.name = 'RpcError';
    this.rpcCode = rpcCode;
  }
}
export function rpcErrorBody(error: unknown): {
  code: number;
  message: string;
  data?: object;
} {
  if (error instanceof RpcError) return { code: error.rpcCode, message: error.message };
  if (error instanceof ToolError) {
    const wrong = ['NOT_FOUND', 'INVALID_ARGUMENTS'].includes(error.detail.code);
    return {
      code: wrong ? rpcCodes.invalidParams : rpcCodes.internal,
      message: error.message,
      data: { errorCode: error.detail.code },
    };
  }
  const message = error instanceof Error ? error.message : 'Request failed.';
  return { code: rpcCodes.internal, message };
}
