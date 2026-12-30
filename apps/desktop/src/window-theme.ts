import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { BrowserWindow, nativeTheme } from 'electron';
import { z } from 'zod';
import type { AppSnapshot } from '@house/project-model';
const storedSchema = z.object({ theme: z.enum(['light', 'dark', 'system']) }).strict();
/** The page's own --table: it shows where the window has nothing of the page yet. */
const TABLE = { light: '#c5c9c6', dark: '#131616' };
let destination = '';
export function windowColour(): string {
  return nativeTheme.shouldUseDarkColors ? TABLE.dark : TABLE.light;
}
/** The window opens before the page can say its theme, so the last one is kept in a file. */
export function initializeWindowTheme(path: string): void {
  destination = path;
  nativeTheme.themeSource = storedTheme(path);
  nativeTheme.on('updated', (): void => {
    for (const window of BrowserWindow.getAllWindows())
      window.setBackgroundColor(windowColour());
  });
}
function storedTheme(path: string): AppSnapshot['theme'] {
  try {
    return storedSchema.parse(JSON.parse(readFileSync(path, 'utf8'))).theme;
  } catch {
    return 'system';
  }
}
/** Title bar, menus and system dialogs look like the page. */
export function followTheme(theme: AppSnapshot['theme']): void {
  if (theme === nativeTheme.themeSource) return;
  nativeTheme.themeSource = theme;
  void writeFile(destination, JSON.stringify({ theme })).catch(console.error);
}
