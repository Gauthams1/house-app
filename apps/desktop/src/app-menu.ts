import { app, BrowserWindow, Menu } from 'electron';
import type { MenuItemConstructorOptions } from 'electron';
import { z } from 'zod';
import { menuChoices } from '@house/desktop-bridge';
import type { MenuChoice } from '@house/desktop-bridge';
import { hasOpenedFile } from './files/pending-files';
type Item = MenuItemConstructorOptions;
const line: Item = { type: 'separator' };
const offerSchema = z.array(z.enum(menuChoices)).max(menuChoices.length);
/** What the page can do now. Undefined while there is no page that could be asked. */
let offered: readonly MenuChoice[] | undefined;
/** Chosen before there was a page. */
let waiting: MenuChoice | undefined;
function send(choice: MenuChoice): void {
  BrowserWindow.getAllWindows()[0]?.webContents.send('house:file-action', choice);
}
/** On the Mac, Home stays open without a window. The next one does what was chosen. */
function choose(choice: MenuChoice): void {
  const [window] = BrowserWindow.getAllWindows();
  if (window?.isMinimized()) window.restore();
  if (offered) send(choice);
  else waiting = choice;
  if (!window) app.emit('activate');
}
/** A file from the Finder opens as soon as the page can open one. */
export function openWaitingFile(): void {
  if (offered?.includes('open') && hasOpenedFile()) send('open');
}
/** The page says what it can do now. Everything else is grey. */
export function offerInMenu(value: unknown): void {
  offered = offerSchema.parse(value);
  enable(offered);
  const chosen = waiting;
  waiting = undefined;
  if (chosen && offered.includes(chosen)) send(chosen);
  else openWaitingFile();
}
/** Without a page, the menu offers what a new window can begin with. */
export function forgetPage(): void {
  offered = undefined;
  enable(['new', 'open', 'settings']);
}
function enable(choices: readonly MenuChoice[]): void {
  const menu = Menu.getApplicationMenu();
  for (const id of menuChoices) {
    const item = menu?.getMenuItemById(id);
    if (item) item.enabled = choices.includes(id);
  }
}
function item(id: MenuChoice, label: string, accelerator?: string): Item {
  return {
    id,
    label,
    ...(accelerator ? { accelerator } : {}),
    click: (): void => {
      choose(id);
    },
  };
}
/** The menu of every Mac app, which Electron makes without Settings. */
function homeMenu(): Item {
  return {
    role: 'appMenu',
    submenu: [
      { role: 'about' },
      line,
      item('settings', 'Settings…', 'CmdOrCtrl+,'),
      line,
      { role: 'services' },
      line,
      { role: 'hide' },
      { role: 'hideOthers' },
      { role: 'unhide' },
      line,
      { role: 'quit' },
    ],
  };
}
function fileMenu(): Item {
  return {
    label: 'File',
    submenu: [
      item('new', 'New project…', 'CmdOrCtrl+N'),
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
const windowMenu: Item = { role: 'windowMenu' };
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
  const parts = [homeMenu(), fileMenu(), editMenu(), viewMenu(), windowMenu];
  Menu.setApplicationMenu(Menu.buildFromTemplate(parts));
  forgetPage();
}
