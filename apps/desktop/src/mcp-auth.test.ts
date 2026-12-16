import { afterEach, expect, it, vi } from 'vitest';
import {
  bearerToken,
  createAuthGuard,
  createFailureThrottle,
  hostAllowed,
  originAllowed,
  tokenMatches,
} from './mcp-auth';
import type { IncomingMessage } from 'node:http';
const compare = vi.hoisted(() => vi.fn());
vi.mock('node:crypto', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:crypto')>();
  compare.mockImplementation(actual.timingSafeEqual);
  return { ...actual, timingSafeEqual: compare };
});
afterEach(() => {
  vi.useRealTimers();
  compare.mockClear();
});
it('compares fixed-length digests through timingSafeEqual for every input length', () => {
  const secret = 'a'.repeat(64);
  expect(tokenMatches(secret, secret)).toBe(true);
  expect(tokenMatches('b'.repeat(64), secret)).toBe(false);
  expect(tokenMatches('', secret)).toBe(false);
  expect(tokenMatches('a'.repeat(100_000), secret)).toBe(false);
  expect(tokenMatches(secret.slice(0, -1), secret)).toBe(false);
  expect(compare).toHaveBeenCalledTimes(5);
  for (const [left, right] of compare.mock.calls as [Buffer, Buffer][]) {
    expect(left).toHaveLength(32);
    expect(right).toHaveLength(32);
  }
});
it.each([
  ['Bearer abc', 'abc'],
  ['bearer abc', 'abc'],
  ['Bearer', ''],
  ['Bearer ', ''],
  ['Bearer  abc', ''],
  ['Bearer a b', ''],
  ['Basic abc', ''],
  ['abc', ''],
  [undefined, ''],
])('extracts the bearer token from %j', (header, expected) => {
  expect(bearerToken(header)).toBe(expected);
});
it.each([
  ['127.0.0.1:4100', 4100, true],
  ['localhost:4100', 4100, true],
  ['LOCALHOST:4100', 4100, true],
  ['[::1]:4100', 4100, true],
  ['127.0.0.1:4101', 4100, false],
  ['127.0.0.1', 4100, false],
  ['127.0.0.1:04100', 4100, false],
  ['localhost.:4100', 4100, false],
  ['localhost.evil.example:4100', 4100, false],
  ['127.0.0.1.evil.example:4100', 4100, false],
  ['evil.example:4100', 4100, false],
  ['localhost:4100@evil.example', 4100, false],
  ['user@localhost:4100', 4100, false],
  ['0.0.0.0:4100', 4100, false],
  ['[::ffff:127.0.0.1]:4100', 4100, false],
  ['127.0.0.1:4100 ', 4100, false],
  ['', 4100, false],
  [undefined, 4100, false],
  ['127.0.0.1:4100', undefined, false],
])('Host %j on port %j is allowed: %j', (host, port, allowed) => {
  expect(hostAllowed(host, port)).toBe(allowed);
});
it.each([
  [undefined, true],
  ['', false],
  ['null', false],
  ['http://localhost', false],
  ['http://localhost:4100', false],
  ['http://127.0.0.1:4100', false],
  ['http://localhost:5173', false],
  ['https://evil.example', false],
  ['file://', false],
  ['chrome-extension://abcdef', false],
])('Origin %j is allowed: %j', (origin, allowed) => {
  expect(originAllowed(origin)).toBe(allowed);
});
it('allows the limit, then throttles with the remaining wait', () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(1_000_000);
  const throttle = createFailureThrottle(3, 60_000);
  for (let index = 0; index < 3; index += 1) {
    throttle.record();
    expect(throttle.retryAfterSeconds()).toBe(0);
  }
  throttle.record();
  expect(throttle.retryAfterSeconds()).toBe(60);
  vi.setSystemTime(1_030_000);
  expect(throttle.retryAfterSeconds()).toBe(30);
});
it('recovers when the window ends and starts counting afresh', () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(1_000_000);
  const throttle = createFailureThrottle(1, 60_000);
  throttle.record();
  throttle.record();
  expect(throttle.retryAfterSeconds()).toBe(60);
  vi.setSystemTime(1_060_000);
  expect(throttle.retryAfterSeconds()).toBe(0);
  throttle.record();
  expect(throttle.retryAfterSeconds()).toBe(0);
});
it('holds constant state however many failures arrive and can be reset', () => {
  const throttle = createFailureThrottle(2, 60_000);
  for (let index = 0; index < 100_000; index += 1) throttle.record();
  expect(throttle.retryAfterSeconds()).toBeGreaterThan(0);
  throttle.reset();
  expect(throttle.retryAfterSeconds()).toBe(0);
});
it('drives the window from an injected clock without touching Date', () => {
  let clock = 100_000;
  const throttle = createFailureThrottle(1, 10_000, (): number => clock);
  throttle.record();
  throttle.record();
  expect(throttle.retryAfterSeconds()).toBe(10);
  clock += 4_000;
  expect(throttle.retryAfterSeconds()).toBe(6);
  clock += 6_000;
  expect(throttle.retryAfterSeconds()).toBe(0);
});
function loopback(authorization: string | undefined): IncomingMessage {
  return {
    headers: { host: '127.0.0.1:4100', authorization },
    socket: { localPort: 4100 },
  } as unknown as IncomingMessage;
}
it('keeps failure counts isolated per guard and never throttles a valid token', () => {
  const strict = (): ReturnType<typeof createAuthGuard> =>
    createAuthGuard({ throttle: createFailureThrottle(1, 60_000, (): number => 1_000) });
  const a = strict();
  const b = strict();
  expect(a.problemFor(loopback('Bearer bad'), 'good')?.status).toBe(401);
  expect(a.problemFor(loopback('Bearer bad'), 'good')?.status).toBe(429);
  expect(a.problemFor(loopback('Bearer good'), 'good')).toBeUndefined();
  expect(b.problemFor(loopback('Bearer bad'), 'good')?.status).toBe(401);
  a.resetThrottle();
  expect(a.problemFor(loopback('Bearer bad'), 'good')?.status).toBe(401);
});
