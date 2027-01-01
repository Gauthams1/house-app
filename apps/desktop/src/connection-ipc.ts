import { installProjectFileIpc } from './files/file-ipc';
import { syncApplication, acknowledgeApplication } from './application-channel';
import { offerInMenu } from './app-menu';
import { answerClosing, knowOpenProject } from './window-closing';
import { followTheme } from './window-theme';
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
import { checkUpdates, openRelease } from './update-service';
import { ipcMain, session } from 'electron';
import type { IpcMainInvokeEvent, Session } from 'electron';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DownloadEnd } from '@house/desktop-bridge';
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
/** The page says that a file is exported when it is on the disk, not when it is offered. */
function followDownloads(): void {
  session.defaultSession.on('will-download', (_event, item, page): void => {
    item.once('done', (_done, state): void => {
      const name = basename(item.getSavePath());
      const end: DownloadEnd = { url: item.getURL(), name, state };
      if (!page.isDestroyed()) page.send('house:download-end', end);
    });
  });
}
export function installConnectionIpc(): void {
  followDownloads();
  installExternalIpc();
  installProjectFileIpc(register);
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
  register('house:window-closing', answerClosing);
  register('house:menu-offer', offerInMenu);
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

/** Milliseconds. The page has stored a change before it tells about it. */
const SETTLE = 60;
let writing: ReturnType<typeof setTimeout> | undefined;
/**
 * Chromium keeps what a page stores in memory for seconds or minutes before it writes it.
 * Home calls it saved at once, so it has to be on the disk at once: a crash took it away.
 */
function writeStorage(session: Session): void {
  writing ??= setTimeout((): void => {
    writing = undefined;
    session.flushStorageData();
  }, SETTLE);
}

function installApplicationIpc(): void {
  ipcMain.handle('house:app-sync', (event, value: unknown): void => {
    trusted(event);
    writeStorage(event.sender.session);
    const state = syncApplication(value, (text): void => {
      event.sender.send('house:app-command', text);
    });
    followTheme(state.theme);
    knowOpenProject(state);
  });
}
