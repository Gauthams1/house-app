import { beforeEach, expect, it, vi } from 'vitest';
import type { MenuItemConstructorOptions } from 'electron';
import { menuChoices } from '@house/desktop-bridge';
import { forgetPage, installMenu, offerInMenu, openWaitingFile } from './app-menu';
import { clearOpenedFiles, queueOpenedFile } from './files/pending-files';
type Item = MenuItemConstructorOptions;
const mocks = vi.hoisted(() => {
  const items = new Map<string, { enabled: boolean }>();
  return {
    app: { isPackaged: true, emit: vi.fn() },
    items,
    menu: { getMenuItemById: (id: string): unknown => items.get(id) },
    build: vi.fn<(template: MenuItemConstructorOptions[]) => object>(),
    windows: [] as object[],
    send: vi.fn(),
    restore: vi.fn(),
  };
});
vi.mock('electron', () => ({
  app: mocks.app,
  BrowserWindow: { getAllWindows: (): object[] => mocks.windows },
  Menu: {
    buildFromTemplate: mocks.build,
    setApplicationMenu: vi.fn(),
    getApplicationMenu: (): object => mocks.menu,
  },
}));
function allItems(template: Item[]): Item[] {
  return template.flatMap((item) => [
    item,
    ...(Array.isArray(item.submenu) ? allItems(item.submenu) : []),
  ]);
}
function install(): Item[] {
  installMenu();
  return allItems(mocks.build.mock.lastCall?.[0] ?? []);
}
/** What a click on an item does. Electron's own arguments do not matter to it. */
function choose(items: Item[], id: string): void {
  const click = items.find((item) => item.id === id)?.click as (() => void) | undefined;
  click?.();
}
const enabled = (): string[] =>
  [...mocks.items].filter(([, item]) => item.enabled).map(([id]) => id);
beforeEach(() => {
  mocks.app.isPackaged = true;
  mocks.app.emit.mockClear();
  mocks.windows = [];
  mocks.items.clear();
  for (const id of menuChoices) mocks.items.set(id, { enabled: true });
  mocks.send.mockClear();
  mocks.restore.mockClear();
  clearOpenedFiles();
});
/** A window, in the Dock or not. Its page says something only when it offers. */
function openWindow(small = false): void {
  const { send, restore } = mocks;
  mocks.windows = [{ isMinimized: (): boolean => small, restore, webContents: { send } }];
}
const asked = (): unknown[] =>
  mocks.send.mock.calls.map(([channel, choice]) => {
    expect(channel).toBe('house:file-action');
    return choice as unknown;
  });
it('offers what the page can do now, and without a page what a window can begin with', () => {
  install();
  expect(enabled()).toEqual(['new', 'open', 'settings']);
  offerInMenu(['save', 'undo']);
  expect(enabled()).toEqual(['save', 'undo']);
  offerInMenu([]);
  expect(enabled()).toEqual([]);
  expect(() => {
    offerInMenu(['quit']);
  }).toThrow();
  forgetPage();
  expect(enabled()).toEqual(['new', 'open', 'settings']);
});
it('asks the page, and takes a small window out of the Dock for it', () => {
  openWindow(true);
  const items = install();
  offerInMenu(menuChoices);
  for (const id of menuChoices) choose(items, id);
  expect(asked()).toEqual([...menuChoices]);
  expect(mocks.restore).toHaveBeenCalled();
  expect(mocks.app.emit).not.toHaveBeenCalled();
});
it('makes a window for what is chosen without one, and asks its page once it is there', () => {
  choose(install(), 'settings');
  expect(mocks.app.emit).toHaveBeenCalledExactlyOnceWith('activate');
  openWindow();
  offerInMenu(menuChoices);
  offerInMenu(menuChoices);
  expect(asked()).toEqual(['settings']);
});
it('forgets what a new page cannot do', () => {
  choose(install(), 'new');
  openWindow();
  offerInMenu(['open']);
  offerInMenu(menuChoices);
  expect(asked()).toEqual([]);
});
it('opens a file from the Finder as soon as the page can', () => {
  openWindow();
  install();
  queueOpenedFile('/chosen/Villa.house');
  openWaitingFile();
  // A dialog waits for an answer.
  offerInMenu(['undo']);
  openWaitingFile();
  expect(asked()).toEqual([]);
  offerInMenu(menuChoices);
  expect(asked()).toEqual(['open']);
});
it('asks for no file when none waits', () => {
  openWindow();
  install();
  queueOpenedFile('/chosen/Villa.house');
  clearOpenedFiles();
  offerInMenu(menuChoices);
  openWaitingFile();
  expect(asked()).toEqual([]);
});
it('has Settings where every Mac app has it', () => {
  const [home] = (install(), mocks.build.mock.lastCall?.[0] ?? []);
  const names = (home?.submenu as Item[]).map(({ role, label }) => role ?? label ?? '');
  expect(names.filter(Boolean)).toEqual([
    ...['about', 'Settings…', 'services', 'hide', 'hideOthers', 'unhide', 'quit'],
  ]);
  const keys = install().map(({ id, accelerator }) => [id, accelerator]);
  expect(keys).toContainEqual(['settings', 'CmdOrCtrl+,']);
  expect(keys).toContainEqual(['new', 'CmdOrCtrl+N']);
});
it('leaves ⌘R to the workspace and shows developer items only in development', () => {
  const roles = (): unknown[] => install().map((item) => item.role);
  expect(roles()).not.toContain('reload');
  expect(roles()).not.toContain('viewMenu');
  mocks.app.isPackaged = false;
  const reload = install().find((item) => item.role === 'reload');
  expect(reload?.accelerator).toBe('Alt+CmdOrCtrl+R');
});
