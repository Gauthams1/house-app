import { app, BrowserWindow, Menu } from 'electron';
import type { MenuItemConstructorOptions } from 'electron';
import type { MenuAction } from '@house/desktop-bridge';
import type { AppSnapshot } from '@house/project-model';
import { askForFile } from './files/pending-files';
type Item = MenuItemConstructorOptions;
const line: Item = { type: 'separator' };
function send(action: MenuAction): void {
  const [window] = BrowserWindow.getAllWindows();
  if (window?.isMinimized()) window.restore();
  window?.webContents.send('house:file-action', action);
}
/** On the Mac, Home stays open without a window. A file can still be opened then. */
function openFile(): void {
  if (BrowserWindow.getAllWindows().length > 0) {
    send('open');
    return;
  }
  askForFile();
  app.emit('activate');
}
function item(id: MenuAction, label: string, accelerator?: string): Item {
  return {
    id,
    label,
    ...(accelerator ? { accelerator } : {}),
    click: (): void => {
      if (id === 'open') openFile();
      else send(id);
    },
  };
}
function fileMenu(): Item {
  return {
    label: 'File',
    submenu: [
      item('open', 'Open project…', 'CmdOrCtrl+O'),
      item('save', 'Save', 'CmdOrCtrl+S'),
      item('saveAs', 'Save as…', 'CmdOrCtrl+Shift+S'),
      line,
      item('import', 'Import project…'),
      item('export', 'Save a copy…'),
      line,
      { role: 'close' },
    ],
  };
}
/** The page gets every key first. What it leaves, like ⌘Z in a text, comes here. */
function editMenu(): Item {
  return {
    label: 'Edit',
    submenu: [
      item('undo', 'Undo', 'CmdOrCtrl+Z'),
      item('redo', 'Redo', 'CmdOrCtrl+Shift+Z'),
      line,
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' },
      { role: 'selectAll' },
    ],
  };
}
/** ⌘R can be the key for Redo, and a reload throws away what someone is typing. */
function viewMenu(): Item {
  const developer: Item[] = [
    line,
    { role: 'reload', accelerator: 'Alt+CmdOrCtrl+R' },
    { role: 'toggleDevTools' },
  ];
  return {
    label: 'View',
    submenu: [
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      line,
      { role: 'togglefullscreen' },
      ...(app.isPackaged ? [] : developer),
    ],
  };
}
export function installMenu(): void {
  const parts = [
    { role: 'appMenu' as const },
    fileMenu(),
    editMenu(),
    viewMenu(),
    { role: 'windowMenu' as const },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(parts));
  updateMenu();
}
/** Greys out what can't work: without a window, without a project, or in view only. */
export function updateMenu(
  state?: Pick<AppSnapshot, 'activeProjectId' | 'readOnly'>,
): void {
  const project = Boolean(state?.activeProjectId);
  const page = state !== undefined;
  enable({
    save: project && !state?.readOnly,
    ...{ saveAs: project, export: project },
    ...{ import: page, undo: page, redo: page },
  });
}
function enable(items: Partial<Record<MenuAction, boolean>>): void {
  const menu = Menu.getApplicationMenu();
  for (const [id, enabled] of Object.entries(items)) {
    const found = menu?.getMenuItemById(id);
    if (found) found.enabled = enabled;
  }
}
