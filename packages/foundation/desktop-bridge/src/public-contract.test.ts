import { expect, it } from 'vitest';
import {
  parseConnectionStatus,
  parseConnectionCheck,
  parseObservedClients,
  parseUpdateInfo,
  parseFileResult,
  parseModelData,
  parseProjectFileInfo,
  parseProjectFileChoice,
} from './index';
const status = {
  running: true,
  endpoint: 'http://localhost:4318',
  token: 'fixture',
  requests: 0,
};
const file = { name: 'Home.house', path: '/fixture/Home.house', digest: 'a'.repeat(64) };
it('normalizes legacy connection grants without granting edit access', () => {
  expect(parseConnectionStatus(status)).toEqual({
    ...status,
    grantScope: 'project',
    writeEnabled: false,
    clients: [],
  });
  expect(
    parseConnectionStatus({ ...status, grantScope: 'session', writeEnabled: true })
      .writeEnabled,
  ).toBe(true);
  expect(() => parseConnectionStatus({ ...status, writeEnabled: 'true' })).toThrow();
});
it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1'])(
  'rejects invalid request count %s',
  (requests) => {
    expect(() => parseConnectionStatus({ ...status, requests })).toThrow();
  },
);
it('bounds and sanitizes observed clients and advertised tools', () => {
  const client = { name: 'x'.repeat(100), version: '1', lastSeenAt: 0 };
  expect(parseObservedClients([client])[0]?.name).toHaveLength(80);
  expect(() => parseObservedClients(Array(9).fill(client))).toThrow();
  expect(() => parseObservedClients([{ ...client, lastSeenAt: Infinity }])).toThrow();
  const tool = { name: 'x'.repeat(130), description: 'd'.repeat(1100), readOnly: true };
  expect(
    parseConnectionCheck({ protocolVersion: '2025-03-26', tools: [tool] }).tools[0],
  ).toEqual({ name: 'x'.repeat(120), description: 'd'.repeat(1000), readOnly: true });
  expect(() =>
    parseConnectionCheck({ protocolVersion: 'v1', tools: Array(201).fill(tool) }),
  ).toThrow();
});
it('validates public file metadata and selected content', () => {
  expect(parseProjectFileInfo({ ...file, extra: true })).toEqual(file);
  expect(
    parseProjectFileChoice({ ...file, text: '{}', ticket: 'fixture', projectId: 'home' }),
  ).toEqual({ ...file, text: '{}', ticket: 'fixture', projectId: 'home' });
  expect(() => parseProjectFileInfo({ ...file, digest: 'wrong' })).toThrow();
  expect(() =>
    parseProjectFileChoice({ ...file, text: 'x'.repeat(10_000_001), ticket: 'fixture' }),
  ).toThrow();
});
it('rejects malformed native model, dialog and release responses', () => {
  expect(parseModelData(new Uint8Array(12))).toHaveLength(12);
  expect(() => parseModelData(new Uint8Array(11))).toThrow();
  expect(() => parseModelData(new ArrayBuffer(12))).toThrow();
  expect(parseFileResult(null)).toBeNull();
  expect(() => parseFileResult({ path: 'fixture' })).toThrow();
  expect(
    parseUpdateInfo({ version: '1.2.3', releaseURL: 'https://example.com/release' })
      .version,
  ).toBe('1.2.3');
  expect(() =>
    parseUpdateInfo({ version: '1.2.3', releaseURL: 'http://example.com/release' }),
  ).toThrow();
});
