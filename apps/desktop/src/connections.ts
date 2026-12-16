import { sharedClientRegistry } from './mcp-clients';
import type { ClientRegistry } from './mcp-clients';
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
import { sharedAuthGuard } from './mcp-auth';
import type { AuthGuard } from './mcp-auth';
export interface ConnectionDeps {
  clients: Pick<ClientRegistry, 'list' | 'reset'>;
  auth: Pick<AuthGuard, 'resetThrottle'>;
  setCommandAccess: typeof setCommandAccess;
  commandAccessEnabled: typeof commandAccessEnabled;
  commandGrantScope: typeof commandGrantScope;
  handleMcp: typeof handleMcp;
}
const realDeps: ConnectionDeps = {
  clients: sharedClientRegistry,
  auth: sharedAuthGuard,
  setCommandAccess,
  commandAccessEnabled,
  commandGrantScope,
  handleMcp,
};
const idle = (): ConnectionStatus => ({
  running: false,
  endpoint: '',
  token: '',
  requests: 0,
});
export class ConnectionManager {
  private server: Server | undefined;
  private file: ProjectFile | undefined;
  private state: ConnectionStatus = idle();
  constructor(private readonly deps: ConnectionDeps) {}
  syncProject(text: unknown): void {
    if (typeof text !== 'string') throw new Error('Invalid project');
    this.file = parseProject(text);
  }
  status(): ConnectionStatus {
    return {
      ...this.state,
      writeEnabled: this.deps.commandAccessEnabled(),
      grantScope: this.deps.commandGrantScope(),
      clients: this.deps.clients.list(),
    };
  }
  async stop(): Promise<ConnectionStatus> {
    this.deps.setCommandAccess(false);
    this.deps.clients.reset();
    this.deps.auth.resetThrottle();
    const active = this.server;
    this.server = undefined;
    this.state = idle();
    if (active)
      await new Promise<void>((resolve, reject): void => {
        active.close((error): void => {
          if (error) reject(error);
          else resolve();
        });
        active.closeAllConnections();
      });
    return this.status();
  }
  async start(port: unknown): Promise<ConnectionStatus> {
    if (
      typeof port !== 'number' ||
      !Number.isInteger(port) ||
      port < 1024 ||
      port > 65535
    )
      throw new Error('Port must be 1024–65535');
    await this.stop();
    const token = randomBytes(32).toString('hex');
    const active = createServer((request, response): void => {
      this.state.requests += 1;
      void this.deps.handleMcp(request, response, token, this.file);
    });
    await new Promise<void>((resolve, reject): void => {
      active.once('error', reject);
      active.listen(port, '127.0.0.1', resolve);
    });
    this.server = active;
    this.state = {
      running: true,
      endpoint: `http://127.0.0.1:${String(port)}/mcp`,
      token,
      requests: 0,
    };
    return this.status();
  }
}
export function createConnectionManager(
  deps: Partial<ConnectionDeps> = {},
): ConnectionManager {
  return new ConnectionManager({ ...realDeps, ...deps });
}
const defaultManager = createConnectionManager();
export function syncProject(text: unknown): void {
  defaultManager.syncProject(text);
}
export function connectionStatus(): ConnectionStatus {
  return defaultManager.status();
}
export function stopConnection(): Promise<ConnectionStatus> {
  return defaultManager.stop();
}
export function startConnection(port: unknown): Promise<ConnectionStatus> {
  return defaultManager.start(port);
}
