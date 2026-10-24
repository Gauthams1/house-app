import type { EditorStore } from '@house/editor-state';
import { parseProject, projectFileOpened } from '@house/editor-state';
import type {
  ProjectFileBridge,
  ProjectFileChoice,
  ProjectFileInfo,
  ProjectFileSave,
} from '@house/desktop-bridge';
import { changeAppSession } from '@house/editor-react';
import { loadProject } from '../projects/project-transfer';
import {
  activeProjectId,
  libraryProjects,
  openLibraryFile,
} from '../projects/project-library';
import { currentProject } from '../projects/project-transfer';
import { fileSnapshot } from './file-snapshot';
import { changeFileSession, rememberFileInfo } from './file-session';
import type { FileAction } from './file-session';
export async function writeNativeFile(
  store: EditorStore,
  bridge: ProjectFileBridge,
  mode: 'save' | 'saveAs' | 'export',
): Promise<boolean> {
  if (mode === 'save' && store.getState().workspace.readOnly)
    throw new Error('Read-only project: use Save As or Export copy.');
  const id = activeProjectId(),
    text = fileSnapshot(store);
  if (!id) throw new Error('Open a project before saving.');
  const info = await bridge.save({ projectId: id, text, mode });
  if (!info) {
    changeFileSession({ message: 'Save canceled' });
    return false;
  }
  return completeWrite(store, info, { projectId: id, text, mode });
}
function completeWrite(
  store: EditorStore,
  info: ProjectFileInfo,
  request: ProjectFileSave,
): boolean {
  if (request.mode !== 'export') rememberFileInfo(request.projectId, info);
  const unchanged =
    request.projectId === activeProjectId() && request.text === fileSnapshot(store);
  changeFileSession({
    message: `${request.mode === 'export' ? 'Exported' : 'Saved'} ${info.name}${unchanged ? '' : '. Newer edits still need saving.'}`,
  });
  return unchanged;
}

export async function readNativeFile(
  store: EditorStore,
  bridge: ProjectFileBridge,
  action: 'open' | 'import',
): Promise<void> {
  const choice = await chooseUnchangedFile(store, bridge);
  if (!choice) return;
  acceptFile(store, choice, action);
  const current = activeProjectId();
  if (action === 'open')
    rememberFileInfo(
      current,
      await bridge.bind({ projectId: current, ticket: choice.ticket }),
    );
  changeFileSession({
    message: `${action === 'import' ? 'Imported copy of' : 'Opened'} ${choice.name}`,
  });
  changeAppSession({ page: 'design' });
}
async function chooseUnchangedFile(
  store: EditorStore,
  bridge: ProjectFileBridge,
): Promise<ProjectFileChoice | null> {
  const id = activeProjectId(),
    text = fileSnapshot(store);
  const choice = await bridge.choose();
  if (!choice) {
    changeFileSession({ message: 'Open canceled' });
    return null;
  }
  if (id !== activeProjectId() || text !== fileSnapshot(store))
    throw new Error('Project changed while choosing a file. Open the file again.');
  return choice;
}
function acceptFile(
  store: EditorStore,
  choice: ProjectFileChoice,
  action: 'open' | 'import',
): void {
  const linked =
    action === 'open' &&
    libraryProjects().find(
      (project) => project.id === choice.projectId && !project.deletedAt,
    );
  const file = parseProject(choice.text);
  if (!linked) {
    loadProject(store, choice.text);
    return;
  }
  openLibraryFile(
    linked.id,
    file,
    currentProject(store),
    store.getState().preferences.localRecovery,
  );
  store.dispatch(projectFileOpened(file));
  changeAppSession({ selected: '' });
}
export async function performFileAction(
  store: EditorStore,
  bridge: ProjectFileBridge,
  action: FileAction,
): Promise<void> {
  if (action === 'open' || action === 'import')
    await readNativeFile(store, bridge, action);
  else await writeNativeFile(store, bridge, action);
}
