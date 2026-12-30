import { projectFileMenu } from './files/file-menu';
import { installFileOpenEvents } from './files/file-open-events';
import { configureAppProfile } from './app-profile';
import { initializeProjectFiles } from './files/file-bindings';
import { setCommandAccess } from './document-command-channel';
import { initializeMcpPolicy } from './mcp-policy-service';
import { initializeWindowTheme, windowColour } from './window-theme';
import { join } from 'node:path';
import { installConnectionIpc } from './connection-ipc';
import { stopConnection } from './connections';
import { app, BrowserWindow, Menu } from 'electron';
import { fileURLToPath } from 'node:url';

function createWindow(): void {
  const window = new BrowserWindow({
    title: 'Home',
    width: 1280,
    height: 850,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: windowColour(),
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      preload: fileURLToPath(new URL('./preload.cjs', import.meta.url)),
    },
  });
  window.webContents.on('did-start-loading', (): void => {
    setCommandAccess(false);
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event): void => {
    event.preventDefault();
  });
  void window
    .loadFile(
      fileURLToPath(
        new URL('../../../packages/shell/editor-ui/dist/index.html', import.meta.url),
      ),
    )
    .catch(console.error);
}
function installMenu(): void {
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      { role: 'appMenu' },
      projectFileMenu(),
      {
        label: 'Edit',
        submenu: [
          { role: 'cut' },
          { role: 'copy' },
          { role: 'paste' },
          { role: 'selectAll' },
        ],
      },
      { role: 'viewMenu' },
      { role: 'windowMenu' },
    ]),
  );
}
configureAppProfile();
installFileOpenEvents();
void app
  .whenReady()
  .then(async (): Promise<void> => {
    initializeWindowTheme(join(app.getPath('userData'), 'window-theme.json'));
    await initializeMcpPolicy(join(app.getPath('userData'), 'mcp-permissions.json'));
    await initializeProjectFiles(
      join(app.getPath('userData'), 'project-file-locations.json'),
    );
    installConnectionIpc();
    installMenu();
    app.dock?.setIcon(
      fileURLToPath(
        new URL(
          '../../../packages/shell/editor-ui/dist/brand/home-app.png',
          import.meta.url,
        ),
      ),
    );
    createWindow();
  })
  .catch(console.error);
app.on('activate', (): void => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
app.on('window-all-closed', (): void => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', (): void => {
  void stopConnection();
});
