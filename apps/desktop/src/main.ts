import { forgetPage, installMenu } from './app-menu';
import { installFileOpenEvents } from './files/file-open-events';
import { configureAppProfile } from './app-profile';
import { initializeProjectFiles } from './files/file-bindings';
import { setCommandAccess } from './document-command-channel';
import { initializeMcpPolicy } from './mcp-policy-service';
import { guardClosing } from './window-closing';
import { keepPlace, leastWindow, openingPlace } from './window-place';
import { initializeWindowTheme, windowColour } from './window-theme';
import { join } from 'node:path';
import { installConnectionIpc } from './connection-ipc';
import { stopConnection } from './connections';
import { app, BrowserWindow } from 'electron';
import { fileURLToPath } from 'node:url';

/** A window where the last one was, with nothing in it yet. */
function placedWindow(): BrowserWindow {
  const file = join(app.getPath('userData'), 'window-place.json');
  const { maximized, ...place } = openingPlace(file);
  const window = new BrowserWindow({
    title: 'Home',
    ...place,
    ...{ minWidth: leastWindow.width, minHeight: leastWindow.height },
    show: !maximized,
    backgroundColor: windowColour(),
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      preload: fileURLToPath(new URL('./preload.cjs', import.meta.url)),
    },
  });
  // Shown before it was large, it would be seen growing.
  if (maximized) {
    window.maximize();
    window.show();
  }
  keepPlace(window, file);
  return window;
}
function createWindow(): void {
  const window = placedWindow();
  window.webContents.on('did-start-loading', (): void => {
    setCommandAccess(false);
  });
  window.webContents.on('did-navigate', forgetPage);
  window.on('closed', forgetPage);
  guardClosing(window);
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

// Not before that: someone can still say no to quitting.
app.on('will-quit', (): void => {
  void stopConnection();
});
