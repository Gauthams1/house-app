import { createHash, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { problem } from './mcp-http-io';
import type { TransportProblem } from './mcp-http-io';
const loopbackHost = /^(127\.0\.0\.1|localhost|\[::1\]):([0-9]{1,5})$/i;
const bearer = /^Bearer ([^\s]+)$/i;
function digest(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}
// Hashing first makes both inputs 32 bytes, so the comparison is constant-time
// and never throws or leaks the token length.
export function tokenMatches(presented: string, expected: string): boolean {
  return timingSafeEqual(digest(presented), digest(expected));
}
export function bearerToken(header: string | undefined): string {
  return (header === undefined ? undefined : bearer.exec(header)?.[1]) ?? '';
}
// DNS rebinding keeps the attacker's hostname in Host, so only loopback names
// carrying the port this listener is actually bound to are accepted.
export function hostAllowed(
  host: string | undefined,
  boundPort: number | undefined,
): boolean {
  const match = host === undefined ? null : loopbackHost.exec(host);
  return !!match && boundPort !== undefined && match[2] === String(boundPort);
}
// No browser page calls this endpoint and the server sends no CORS headers, so
// every request that carries an Origin is a browser context and is refused.
export function originAllowed(origin: string | undefined): boolean {
  return origin === undefined;
}
export class FailureThrottle {
  private windowStart = 0;
  private count = 0;
  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number,
  ) {}
  record(): void {
    this.expire();
    this.count += 1;
  }
  retryAfterSeconds(): number {
    this.expire();
    if (this.count <= this.limit) return 0;
    return Math.max(1, Math.ceil((this.windowStart + this.windowMs - this.now()) / 1000));
  }
  reset(): void {
    this.windowStart = 0;
    this.count = 0;
  }
  private expire(): void {
    if (this.now() - this.windowStart < this.windowMs) return;
    this.windowStart = this.now();
    this.count = 0;
  }
}
export function createFailureThrottle(
  limit: number,
  windowMs: number,
  now: () => number = (): number => Date.now(),
): FailureThrottle {
  return new FailureThrottle(limit, windowMs, now);
}
export interface AuthGuardDeps {
  throttle: FailureThrottle;
}
export class AuthGuard {
  constructor(private readonly deps: AuthGuardDeps) {}
  resetThrottle(): void {
    this.deps.throttle.reset();
  }
  problemFor(request: IncomingMessage, token: string): TransportProblem | undefined {
    if (!hostAllowed(request.headers.host, request.socket.localPort))
      return problem(
        403,
        'host_not_allowed',
        'Host header must name this loopback listener.',
      );
    if (!originAllowed(request.headers.origin))
      return problem(
        403,
        'origin_not_allowed',
        'Requests carrying a browser Origin are refused.',
      );
    if (tokenMatches(bearerToken(request.headers.authorization), token)) return undefined;
    return this.failedToken();
  }
  // A correct token is never throttled: every local process shares one loopback
  // address, so a lockout would let any of them deny service to the real client.
  // The 256-bit token, not this counter, is the brute-force defence.
  private failedToken(): TransportProblem {
    this.deps.throttle.record();
    const wait = this.deps.throttle.retryAfterSeconds();
    if (wait > 0)
      return problem(
        429,
        'too_many_failures',
        'Too many failed authentication attempts.',
        { 'Retry-After': String(wait) },
      );
    return problem(401, 'unauthorized', 'Missing or invalid bearer token.', {
      'WWW-Authenticate': 'Bearer realm="Home MCP"',
    });
  }
}
export function createAuthGuard(deps: Partial<AuthGuardDeps> = {}): AuthGuard {
  return new AuthGuard({ throttle: createFailureThrottle(20, 60_000), ...deps });
}
export const sharedAuthGuard = createAuthGuard();
export function resetAuthThrottle(): void {
  sharedAuthGuard.resetThrottle();
}
export function authProblem(
  request: IncomingMessage,
  token: string,
): TransportProblem | undefined {
  return sharedAuthGuard.problemFor(request, token);
}
