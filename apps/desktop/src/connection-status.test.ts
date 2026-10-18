import { expect, it } from 'vitest';
import { parseConnectionStatus } from '@house/desktop-bridge';
const status = {
  running: true,
  endpoint: 'http://127.0.0.1:5890/mcp',
  token: 'fixture',
  requests: 0,
};
it('reports the native edit grant and treats older responses as read-only', (): void => {
  expect(parseConnectionStatus({ ...status, writeEnabled: true }).writeEnabled).toBe(
    true,
  );
  expect(parseConnectionStatus(status).writeEnabled).toBe(false);
});
it('rejects a malformed native edit grant instead of treating a string as enabled', (): void => {
  expect((): void => {
    parseConnectionStatus({ ...status, writeEnabled: 'true' });
  }).toThrow('Invalid edit grant');
});
