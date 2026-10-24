import type { ProjectFileBridge } from './project-files';
export * from './project-files';
import type { McpPolicyState, McpPolicy } from './permissions/scopes';
export * from './permissions/scopes';
export * from './permissions/catalog';
export * from './permissions/parse';
export * from './permissions/read-catalog';
import type { DocumentationId } from './documentation';
export * from './documentation';
export * from './client-setup';
import { parseObservedClients } from './connection-check';
import type { ConnectionCheck, ObservedClient } from './connection-check';
export * from './connection-check';
export interface ConnectionStatus {
  running: boolean;
  endpoint: string;
  token: string;
  requests: number;
  writeEnabled?: boolean;
  grantScope?: 'project' | 'session';
  clients?: ObservedClient[];
}
export interface UpdateInfo {
  version: string;
  releaseURL: string;
}
export interface DesktopBridge {
  files?: ProjectFileBridge;
  syncApplication: (text: string) => Promise<void>;
  acknowledgeApplication: (text: string) => Promise<void>;
  onApplicationCommand: (callback: (text: string) => void) => () => void;
  setCommandGrant: (scope: 'project' | 'session') => Promise<void>;
  mcpPolicy: () => Promise<McpPolicyState>;
  setMcpPolicy: (update: {
    policy: McpPolicy;
    revision: number;
  }) => Promise<McpPolicyState>;
  openDocumentation: (id: DocumentationId) => Promise<void>;
  checkConnection: () => Promise<ConnectionCheck>;
  syncWorkspace: (text: string) => Promise<void>;
  setCommandAccess: (enabled: boolean) => Promise<void>;
  acknowledgeCommand: (text: string) => Promise<void>;
  onBuildingCommand: (callback: (text: string) => void) => () => void;
  modelData: (id: string) => Promise<Uint8Array>;
  environmentData?: (id: string) => Promise<Uint8Array>;
  openProject: () => Promise<string | null>;
  saveProject: (text: string) => Promise<string | null>;
  checkUpdates: (url: string) => Promise<UpdateInfo>;
  openRelease: (url: string) => Promise<void>;
  readonly platform: 'darwin' | 'win32' | 'linux' | 'other';
  connectionStatus: () => Promise<ConnectionStatus>;
  startConnection: (port: number) => Promise<ConnectionStatus>;
  stopConnection: () => Promise<ConnectionStatus>;
  syncProject: (text: string) => Promise<void>;
}
export function parseConnectionStatus(value: unknown): ConnectionStatus {
  if (typeof value !== 'object' || value === null)
    throw new Error('Invalid connection status');
  const v = value as Partial<ConnectionStatus>;
  if (
    typeof v.running !== 'boolean' ||
    typeof v.endpoint !== 'string' ||
    typeof v.token !== 'string'
  )
    throw new Error('Invalid connection status');
  return {
    running: v.running,
    endpoint: v.endpoint,
    token: v.token,
    requests: parseRequestCount(v.requests),
    grantScope: v.grantScope === 'session' ? 'session' : 'project',
    writeEnabled: parseWriteGrant(v.writeEnabled),
    clients: parseObservedClients(v.clients),
  };
}
function parseRequestCount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0)
    throw new Error('Invalid connection status');
  return value;
}
function parseWriteGrant(value: unknown): boolean {
  if (value === undefined) return false;
  if (typeof value !== 'boolean') throw new Error('Invalid edit grant');
  return value;
}
declare global {
  interface Window {
    houseDesktop?: DesktopBridge;
  }
}

export function parseUpdateInfo(value: unknown): UpdateInfo {
  if (typeof value !== 'object' || value === null)
    throw new Error('Invalid release manifest');
  const v = value as Partial<UpdateInfo>;
  if (
    typeof v.version !== 'string' ||
    !/^\d+\.\d+\.\d+$/.test(v.version) ||
    typeof v.releaseURL !== 'string' ||
    !v.releaseURL.startsWith('https://')
  )
    throw new Error('Invalid release manifest');
  return { version: v.version, releaseURL: v.releaseURL };
}

export function parseFileResult(value: unknown): string | null {
  if (value !== null && typeof value !== 'string') throw new Error('Invalid file result');
  return value;
}

export function parseModelData(value: unknown): Uint8Array {
  if (!(value instanceof Uint8Array) || value.length < 12 || value.length > 50_000_000)
    throw new Error('Invalid model response');
  return value;
}
