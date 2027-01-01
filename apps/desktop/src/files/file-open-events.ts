import { isAbsolute, extname } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { openWaitingFile } from '../app-menu';
import { queueOpenedFile } from './pending-files';
export function installFileOpenEvents(): void {
  for (const path of process.argv.slice(1)) {
    if (isAbsolute(path) && ['.house', '.json'].includes(extname(path).toLowerCase()))
      queueOpenedFile(path);
  }
  app.on('open-file', (event, path): void => {
    event.preventDefault();
    queueOpenedFile(path);
    const window = BrowserWindow.getAllWindows()[0];
    if (!window && app.isReady()) app.emit('activate');
    if (!window) return;
    window.show();
    window.focus();
    openWaitingFile();
  });
}
