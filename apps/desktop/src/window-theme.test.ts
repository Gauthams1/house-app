import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { followTheme, initializeWindowTheme, windowColour } from './window-theme';
const mocks = vi.hoisted(() => ({
  theme: {
    themeSource: 'system',
    shouldUseDarkColors: false,
    on: vi.fn<(event: string, listener: () => void) => void>(),
  },
  windows: [{ setBackgroundColor: vi.fn() }],
}));
vi.mock('electron', () => ({
  nativeTheme: mocks.theme,
  BrowserWindow: { getAllWindows: (): object[] => mocks.windows },
}));
const roots: string[] = [];
const newFile = (): string => {
  const root = mkdtempSync(join(tmpdir(), 'theme-'));
  roots.push(root);
  return join(root, 'theme.json');
};
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
beforeEach(() => {
  vi.clearAllMocks();
  mocks.theme.themeSource = 'system';
  mocks.theme.shouldUseDarkColors = false;
});
it('opens in the theme that Home had last', async () => {
  const path = newFile();
  initializeWindowTheme(path);
  followTheme('dark');
  await vi.waitFor(() => {
    expect(readFileSync(path, 'utf8')).toBe('{"theme":"dark"}');
  });
  mocks.theme.themeSource = 'system';
  initializeWindowTheme(path);
  expect(mocks.theme.themeSource).toBe('dark');
});
it.each(['', '{"theme":"blue"}', '[]'])(
  'follows the Mac when the kept theme is unreadable: %s',
  (text) => {
    const path = newFile();
    writeFileSync(path, text);
    initializeWindowTheme(path);
    expect(mocks.theme.themeSource).toBe('system');
  },
);
it('gives open windows the table of the new theme', () => {
  initializeWindowTheme(newFile());
  mocks.theme.shouldUseDarkColors = true;
  mocks.theme.on.mock.calls[0]?.[1]();
  expect(mocks.windows[0]?.setBackgroundColor).toHaveBeenCalledWith(windowColour());
});
it('uses the colours of the page itself', () => {
  const css = readFileSync(
    new URL('../../../packages/foundation/ui-tokens/src/theme.css', import.meta.url),
    'utf8',
  );
  const light = windowColour();
  mocks.theme.shouldUseDarkColors = true;
  expect(css).toContain(`--table: light-dark(${light}, ${windowColour()});`);
});
