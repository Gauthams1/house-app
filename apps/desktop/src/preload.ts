import { projectFiles } from './files/file-bridge';
import { contextBridge, ipcRenderer } from 'electron';
import {
  parseMcpPolicyState,
  parseConnectionStatus,
  parseConnectionCheck,
  parseUpdateInfo,
  parseFileResult,
  parseModelData,
} from '@house/desktop-bridge';
import type {
  DesktopBridge,
  ConnectionStatus,
  UpdateInfo,
  DocumentationId,
} from '@house/desktop-bridge';
function platform(): DesktopBridge['platform'] {
  return process.platform === 'darwin' ||
    process.platform === 'win32' ||
    process.platform === 'linux'
    ? process.platform
    : 'other';
}
async function status(channel: string, port?: number): Promise<ConnectionStatus> {
  const value: unknown = await ipcRenderer.invoke(channel, port);
  return parseConnectionStatus(value);
}
const bridge: DesktopBridge = Object.freeze({
  platform: platform(),
  files: projectFiles,
  syncApplication: async (text: string): Promise<void> => {
    await ipcRenderer.invoke('house:app-sync', text);
  },
  acknowledgeApplication: async (text: string): Promise<void> => {
    await ipcRenderer.invoke('house:app-ack', text);
  },
  setCommandGrant: async (scope: 'project' | 'session'): Promise<void> => {
    await ipcRenderer.invoke('house:command-grant', scope);
  },
  onApplicationCommand: (callback: (text: string) => void): (() => void) => {
    const listener = (_event: unknown, value: unknown): void => {
      if (typeof value === 'string') callback(value);
    };
    ipcRenderer.on('house:app-command', listener);
    return (): void => {
      ipcRenderer.removeListener('house:app-command', listener);
    };
  },
  mcpPolicy: async () =>
    parseMcpPolicyState(await ipcRenderer.invoke('house:mcp-policy')),
  setMcpPolicy: async (update: Parameters<DesktopBridge['setMcpPolicy']>[0]) =>
    parseMcpPolicyState(await ipcRenderer.invoke('house:mcp-policy-set', update)),
  openDocumentation: async (id: DocumentationId) => {
    await ipcRenderer.invoke('house:documentation-open', id);
  },
  checkConnection: async () =>
    parseConnectionCheck(await ipcRenderer.invoke('house:connection-check')),
  syncWorkspace: async (text: string): Promise<void> => {
    await ipcRenderer.invoke('house:workspace-sync', text);
  },
  setCommandAccess: async (enabled: boolean): Promise<void> => {
    await ipcRenderer.invoke('house:command-access', enabled);
  },
  acknowledgeCommand: async (text: string): Promise<void> => {
    await ipcRenderer.invoke('house:command-ack', text);
  },
  onBuildingCommand: (callback: (text: string) => void): (() => void) => {
    const listener = (_event: unknown, value: unknown): void => {
      if (typeof value === 'string') callback(value);
    };
    ipcRenderer.on('house:building-command', listener);
    return (): void => {
      ipcRenderer.removeListener('house:building-command', listener);
    };
  },
  environmentData: async (id: string): Promise<Uint8Array> => {
    const value: unknown = await ipcRenderer.invoke('house:environment-data', id);
    return parseModelData(value);
  },
  modelData: async (id: string): Promise<Uint8Array> => {
    const value: unknown = await ipcRenderer.invoke('house:model-data', id);
    return parseModelData(value);
  },
  openProject: async (): Promise<string | null> => {
    const value: unknown = await ipcRenderer.invoke('house:project-open');
    return parseFileResult(value);
  },
  saveProject: async (text: string): Promise<string | null> => {
    const value: unknown = await ipcRenderer.invoke('house:project-save', text);
    return parseFileResult(value);
  },
  checkUpdates: async (url: string): Promise<UpdateInfo> => {
    const value: unknown = await ipcRenderer.invoke('house:updates-check', url);
    return parseUpdateInfo(value);
  },
  openRelease: async (url: string): Promise<void> => {
    await ipcRenderer.invoke('house:release-open', url);
  },
  connectionStatus: (): Promise<ConnectionStatus> => status('house:connection-status'),
  startConnection: (port: number): Promise<ConnectionStatus> =>
    status('house:connection-start', port),
  stopConnection: (): Promise<ConnectionStatus> => status('house:connection-stop'),
  syncProject: async (text: string): Promise<void> => {
    await ipcRenderer.invoke('house:project-sync', text);
  },
});
contextBridge.exposeInMainWorld('houseDesktop', bridge);
