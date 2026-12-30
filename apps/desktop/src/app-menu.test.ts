import { beforeEach, expect, it, vi } from 'vitest';
import type { MenuItemConstructorOptions } from 'electron';
import { installMenu, updateMenu } from './app-menu';
import { clearOpenedFiles, hasOpenedFile } from './files/pending-files';
type Item = MenuItemConstructorOptions;
const mocks = vi.hoisted(() => {
  const items = new Map<string, { enabled: boolean }>();
  return {
    app: { isPackaged: true, emit: vi.fn() },
    items,
    menu: { getMenuItemById: (id: string): unknown => items.get(id) },
    build: vi.fn<(template: MenuItemConstructorOptions[]) => object>(),
    windows: [] as object[],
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
  for (const id of ['save', 'saveAs', 'import', 'export', 'undo', 'redo'])
    mocks.items.set(id, { enabled: true });
  clearOpenedFiles();
});
it('offers only what can work now', () => {
  install();
  expect(enabled()).toEqual([]);
  updateMenu({ activeProjectId: '', readOnly: false });
  expect(enabled()).toEqual(['import', 'undo', 'redo']);
  updateMenu({ activeProjectId: 'home', readOnly: true });
  expect(enabled()).toEqual(['saveAs', 'import', 'export', 'undo', 'redo']);
  updateMenu({ activeProjectId: 'home', readOnly: false });
  expect(enabled()).toEqual([...mocks.items.keys()]);
});
it('asks the page, and takes a small window out of the Dock for it', () => {
  const window = {
    isMinimized: (): boolean => true,
    restore: vi.fn(),
    webContents: { send: vi.fn() },
  };
  mocks.windows = [window];
  const items = install();
  for (const id of ['open', 'save', 'undo']) choose(items, id);
  expect(window.webContents.send.mock.calls).toEqual(
    ['open', 'save', 'undo'].map((id) => ['house:file-action', id]),
  );
  expect(window.restore).toHaveBeenCalled();
});
it('makes a window when a file is opened without one', () => {
  choose(install(), 'open');
  expect(mocks.app.emit).toHaveBeenCalledWith('activate');
  expect(hasOpenedFile()).toBe(true);
});
it('leaves ⌘R to the workspace and shows developer items only in development', () => {
  const roles = (): unknown[] => install().map((item) => item.role);
  expect(roles()).not.toContain('reload');
  expect(roles()).not.toContain('viewMenu');
  mocks.app.isPackaged = false;
  const reload = install().find((item) => item.role === 'reload');
  expect(reload?.accelerator).toBe('Alt+CmdOrCtrl+R');
});
