import { parseProject } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { DesktopBridge } from '@house/desktop-bridge';
import { currentProject, loadProject } from './project-transfer';
import { writeRecovery, storageError } from './recovery-storage';
export async function openNativeProject(
  store: EditorStore,
  bridge: Pick<DesktopBridge, 'openProject'>,
): Promise<string> {
  const before = JSON.stringify(currentProject(store));
  const content = await bridge.openProject();
  if (content === null) return 'Open canceled';
  if (before !== JSON.stringify(currentProject(store)))
    throw new Error('The model changed while opening. Open the file again.');
  parseProject(content);
  preserveCurrentProject(store);
  loadProject(store, content);
  return 'Project opened';
}
function preserveCurrentProject(store: EditorStore): void {
  const preferences = store.getState().preferences;
  if (!preferences.localRecovery) return;
  writeRecovery(currentProject(store), preferences.recoveryCount);
  if (storageError()) throw new Error('Recovery failed. Save a backup before opening.');
}
export async function saveNativeProject(
  store: EditorStore,
  bridge: Pick<DesktopBridge, 'saveProject'>,
): Promise<string> {
  const before = JSON.stringify(currentProject(store));
  const name = await bridge.saveProject(before);
  if (name === null) return 'Save canceled';
  return before === JSON.stringify(currentProject(store))
    ? `Saved ${name}`
    : `Saved ${name}. Newer edits still need saving.`;
}
