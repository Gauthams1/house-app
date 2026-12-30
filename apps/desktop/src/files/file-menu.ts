import { BrowserWindow } from 'electron';
import type { MenuItemConstructorOptions } from 'electron';
import type { ProjectFileAction } from '@house/desktop-bridge';
function send(action: ProjectFileAction): void {
  BrowserWindow.getFocusedWindow()?.webContents.send('house:file-action', action);
}
export function projectFileMenu(): MenuItemConstructorOptions {
  return {
    label: 'File',
    submenu: [
      {
        label: 'Open project…',
        accelerator: 'CmdOrCtrl+O',
        click: (): void => {
          send('open');
        },
      },
      {
        label: 'Save',
        accelerator: 'CmdOrCtrl+S',
        click: (): void => {
          send('save');
        },
      },
      {
        label: 'Save as…',
        accelerator: 'CmdOrCtrl+Shift+S',
        click: (): void => {
          send('saveAs');
        },
      },
      { type: 'separator' },
      {
        label: 'Import project…',
        click: (): void => {
          send('import');
        },
      },
      {
        label: 'Save a copy…',
        click: (): void => {
          send('export');
        },
      },
      { type: 'separator' },
      { role: 'close' },
    ],
  };
}
