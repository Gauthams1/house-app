import { notify } from '@house/editor-react';
import { decodeHouseFile, MAX_HOUSE_FILE_BYTES } from '@house/project-model';
import type { EditorStore } from '@house/editor-state';
import { currentProject, loadProject } from '../projects/project-transfer';
import { importedText } from './file-actions';
import { failureText } from './saving';
/** For a browser: adds a file from this computer as a project of its own. */
export function chooseImport(store: EditorStore): void {
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = '.house,.json,application/json';
  picker.addEventListener('change', () => {
    const file = picker.files?.[0];
    if (file) void importFile(store, file);
  });
  picker.click();
}
async function importFile(store: EditorStore, file: File): Promise<void> {
  const before = currentProject(store).name;
  try {
    if (file.size > MAX_HOUSE_FILE_BYTES) throw new Error('Project too large');
    const text = await decodeHouseFile(new Uint8Array(await file.arrayBuffer()));
    loadProject(store, text);
    notify(importedText(currentProject(store).name, before));
  } catch (error) {
    notify(failureText('import', error));
  }
}
