import { app } from 'electron';
import { isAbsolute, join } from 'node:path';
import { mkdirSync } from 'node:fs';
export function configureAppProfile(): void {
  // Keep the installed House profile across the product rename.
  const previous = app.isPackaged
    ? join(app.getPath('appData'), 'House')
    : app.getPath('userData');
  const path = app.commandLine.getSwitchValue('user-data-dir') || previous;
  if (!isAbsolute(path)) throw new Error('User data directory must be absolute');
  mkdirSync(path, { recursive: true });
  app.setPath('userData', path);
  app.setName('Home');
}
