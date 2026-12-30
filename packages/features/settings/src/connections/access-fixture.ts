import type { ConnectionCheck, ConnectionStatus } from '@house/desktop-bridge';
import type { Access } from './useAccess';
export const TOKEN = 'f3a9c1d2e4b59687';
export const stoppedServer: ConnectionStatus = {
  running: false,
  endpoint: '',
  token: '',
  requests: 0,
};
export const runningServer: ConnectionStatus = {
  running: true,
  endpoint: 'http://127.0.0.1:5891/mcp',
  token: TOKEN,
  requests: 4,
};
export const passed: ConnectionCheck = { protocolVersion: '2025-11-25', tools: [] };
const done = (): Promise<void> => Promise.resolve();
/** The state of a page that nobody clicks on. */
export function accessFixture(change: Partial<Access> = {}): Access {
  return {
    status: runningServer,
    port: 5890,
    setPort: () => undefined,
    message: '',
    busy: false,
    toggle: done,
    refresh: done,
    tested: undefined,
    test: { busy: false, error: '', run: done },
    edits: undefined,
    allow: done,
    permission: { busy: false, error: '' },
    ...change,
  };
}
