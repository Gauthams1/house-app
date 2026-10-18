import { app } from 'electron';
import { isAbsolute } from 'node:path';
import { mkdirSync } from 'node:fs';
export function configureAppProfile(): void {
  const path = app.commandLine.getSwitchValue('user-data-dir');
  if (!path) return;
  if (!isAbsolute(path)) throw new Error('User data directory must be absolute');
  mkdirSync(path, { recursive: true });
  app.setPath('userData', path);
}
