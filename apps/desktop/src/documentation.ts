import { shell } from 'electron';
import { documentationURL } from '@house/desktop-bridge';
export async function openDocumentation(id: unknown): Promise<void> {
  await shell.openExternal(documentationURL(id));
}
