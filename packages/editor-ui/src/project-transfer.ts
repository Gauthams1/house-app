import { encodeHouseFile } from '@house/project-model';
import { changeAppSession } from '@house/editor-react';
import { preserveUnreadableRecovery } from './unreadable-recovery';
import { parseProject, projectFileOpened } from '@house/editor-state';
import type { EditorStore, ProjectFile } from '@house/editor-state';
import {
  createLibraryProject,
  openLibraryProject,
  saveActiveProject,
} from './project-library';
export function currentProject(store: EditorStore): ProjectFile {
  const state = store.getState();
  return {
    version: 1,
    name: state.preferences.projectName,
    elements: state.workspace.elements,
    ...(state.workspace.building ? { building: state.workspace.building } : {}),
  };
}
export function loadProject(
  store: EditorStore,
  text: string,
  mode: 'import' | 'restore' = 'import',
): void {
  if (mode === 'restore' && store.getState().workspace.readOnly)
    throw new Error('Reviewer cannot restore a checkpoint.');
  const file = parseProject(text);
  if (!preserveUnreadableRecovery())
    throw new Error('Could not preserve unreadable recovery.');
  if (mode === 'import')
    createLibraryProject(
      file,
      currentProject(store),
      store.getState().preferences.localRecovery,
    );
  else saveActiveProject(file, store.getState().preferences.localRecovery);
  store.dispatch(projectFileOpened(file));
  changeAppSession({ selected: '' });
}
export function openSavedProject(store: EditorStore, id: string): void {
  const file = openLibraryProject(
    id,
    currentProject(store),
    store.getState().preferences.localRecovery,
  );
  store.dispatch(projectFileOpened(file));
  changeAppSession({ selected: '' });
}
export function downloadFile(name: string, content: BlobPart, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout((): void => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export async function downloadHouseProject(file: ProjectFile): Promise<void> {
  const bytes = await encodeHouseFile(JSON.stringify(file));
  const name = file.name.replace(/[^a-zA-Z0-9 _-]/g, '_');
  downloadFile(`${name}.house`, bytes, 'application/octet-stream');
}
