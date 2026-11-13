import type { IncomingMessage, ServerResponse } from 'node:http';
export const maxBodyBytes = 1_000_000;
export interface TransportProblem {
  status: number;
  reason: string;
  message: string;
  rpcCode?: number;
  headers?: Record<string, string>;
}
export function problem(
  status: number,
  reason: string,
  message: string,
  headers?: Record<string, string>,
): TransportProblem {
  return { status, reason, message, ...(headers ? { headers } : {}) };
}
export class TransportError extends Error {
  readonly problem: TransportProblem;
  constructor(problem: TransportProblem) {
    super(problem.message);
    this.problem = problem;
  }
}
export function sendProblem(response: ServerResponse, issue: TransportProblem): void {
  const body = JSON.stringify({
    jsonrpc: '2.0',
    id: null,
    error: {
      code: issue.rpcCode ?? -32000,
      message: issue.message,
      data: { status: issue.status, reason: issue.reason },
    },
  });
  response
    .writeHead(issue.status, {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...issue.headers,
    })
    .end(body);
}
const tooLarge: TransportProblem = {
  status: 413,
  reason: 'payload_too_large',
  message: `Request body exceeds ${String(maxBodyBytes)} bytes. Send smaller requests.`,
};
const malformed: TransportProblem = {
  status: 400,
  reason: 'parse_error',
  message: 'Request body is not valid JSON.',
  rpcCode: -32700,
};
export const invalidRequest: TransportProblem = {
  status: 400,
  reason: 'invalid_request',
  message: 'Request is not a valid JSON-RPC message.',
  rpcCode: -32600,
};
// Reads by event rather than for-await: leaving a for-await early destroys the
// request and its socket, so the 413 could never be delivered to the client.
function readBody(request: IncomingMessage): Promise<string> {
  const declared = Number(request.headers['content-length']);
  if (declared > maxBodyBytes) return Promise.reject(new TransportError(tooLarge));
  return new Promise((resolve, reject): void => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on('data', (chunk: Buffer): void => {
      size += chunk.length;
      if (size <= maxBodyBytes) chunks.push(chunk);
      else if (size - chunk.length <= maxBodyBytes) reject(new TransportError(tooLarge));
    });
    request.once('end', (): void => {
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    request.once('error', reject);
  });
}
export async function readJsonBody(request: IncomingMessage): Promise<unknown> {
  const text = await readBody(request);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new TransportError(malformed);
  }
}
