import { observedClients, resetObservedClients } from './mcp-clients';
import {
  setCommandAccess,
  commandAccessEnabled,
  commandGrantScope,
} from './document-command-channel';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { randomBytes } from 'node:crypto';
import { parseProject } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import type { ConnectionStatus } from '@house/desktop-bridge';
import { handleMcp } from './mcp-http';
import { resetAuthThrottle } from './mcp-auth';
let server: Server | undefined;
let file: ProjectFile | undefined;
let state: ConnectionStatus = { running: false, endpoint: '', token: '', requests: 0 };
export function syncProject(text: unknown): void {
  if (typeof text !== 'string') throw new Error('Invalid project');
  file = parseProject(text);
}
export function connectionStatus(): ConnectionStatus {
  return {
    ...state,
    writeEnabled: commandAccessEnabled(),
    grantScope: commandGrantScope(),
    clients: observedClients(),
  };
}
export async function stopConnection(): Promise<ConnectionStatus> {
  setCommandAccess(false);
  resetObservedClients();
  resetAuthThrottle();
  const active = server;
  server = undefined;
  state = { running: false, endpoint: '', token: '', requests: 0 };
  if (active)
    await new Promise<void>((resolve, reject): void => {
      active.close((error): void => {
        if (error) reject(error);
        else resolve();
      });
      active.closeAllConnections();
    });
  return connectionStatus();
}
export async function startConnection(port: unknown): Promise<ConnectionStatus> {
  if (typeof port !== 'number' || !Number.isInteger(port) || port < 1024 || port > 65535)
    throw new Error('Port must be 1024–65535');
  await stopConnection();
  const token = randomBytes(32).toString('hex');
  const active = createServer((request, response): void => {
    state.requests += 1;
    void handleMcp(request, response, token, file);
  });
  await new Promise<void>((resolve, reject): void => {
    active.once('error', reject);
    active.listen(port, '127.0.0.1', resolve);
  });
  server = active;
  state = {
    running: true,
    endpoint: `http://127.0.0.1:${String(port)}/mcp`,
    token,
    requests: 0,
  };
  return connectionStatus();
}
