import { installProjectFileIpc } from './files/file-ipc';
import { syncApplication, acknowledgeApplication } from './application-channel';
import { setCommandGrant } from './document-command-channel';
import { getMcpPolicy, updateMcpPolicy } from './mcp-policy-service';
import { openDocumentation } from './documentation';
import { checkConnection } from './connection-check';
import {
  syncWorkspace,
  acknowledgeCommand,
  setCommandAccess,
} from './document-command-channel';
import { environmentData } from './environment-assets';
import { modelData } from './model-assets';
import { openProjectDialog, saveProjectDialog } from './project-dialogs';
import { checkUpdates, openRelease } from './update-service';
import { ipcMain } from 'electron';
import type { IpcMainInvokeEvent } from 'electron';
import { fileURLToPath } from 'node:url';
import {
  connectionStatus,
  startConnection,
  stopConnection,
  syncProject,
} from './connections';
function trusted(event: IpcMainInvokeEvent): void {
  const url = event.senderFrame?.url;
  const expected = fileURLToPath(
    new URL('../../../packages/shell/editor-ui/dist/index.html', import.meta.url),
  );
  if (!url?.startsWith('file:') || fileURLToPath(url) !== expected)
    throw new Error('Untrusted renderer');
}
function register(channel: string, handler: (value: unknown) => unknown): void {
  ipcMain.handle(channel, (event, value: unknown): unknown => {
    trusted(event);
    return handler(value);
  });
}
export function installConnectionIpc(): void {
  installExternalIpc();
  installFileIpc();
  register('house:connection-status', connectionStatus);
  register('house:connection-check', checkConnection);
  register('house:connection-start', startConnection);
  register('house:connection-stop', stopConnection);
  register('house:project-sync', syncProject);
  installAssetIpc();
  installBuildingIpc();
}
function installBuildingIpc(): void {
  register('house:app-ack', acknowledgeApplication);
  register('house:command-grant', setCommandGrant);
  installApplicationIpc();
  register('house:mcp-policy', getMcpPolicy);
  register('house:mcp-policy-set', updateMcpPolicy);
  register('house:command-ack', acknowledgeCommand);
  register('house:command-access', setCommandAccess);
  ipcMain.handle('house:workspace-sync', (event, value: unknown): void => {
    trusted(event);
    syncWorkspace(value, (text): void => {
      event.sender.send('house:building-command', text);
    });
  });
}

function installAssetIpc(): void {
  register('house:model-data', modelData);
  register('house:environment-data', environmentData);
}

function installExternalIpc(): void {
  register('house:documentation-open', openDocumentation);
  register('house:updates-check', checkUpdates);
  register('house:release-open', openRelease);
}

function installApplicationIpc(): void {
  ipcMain.handle('house:app-sync', (event, value: unknown): void => {
    trusted(event);
    syncApplication(value, (text): void => {
      event.sender.send('house:app-command', text);
    });
  });
}

function installFileIpc(): void {
  installProjectFileIpc(register);
  register('house:project-open', openProjectDialog);
  register('house:project-save', saveProjectDialog);
}
