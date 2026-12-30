import type { EditorStore, ProjectFile } from '@house/editor-state';
import { parseProject, projectFileOpened } from '@house/editor-state';
import type {
  ProjectFileBridge,
  ProjectFileChoice,
  ProjectFileInfo,
  ProjectFileSave,
} from '@house/desktop-bridge';
import { appSession, changeAppSession, notify } from '@house/editor-react';
import { notice } from '@house/settings';
import { currentProject, loadProject } from '../projects/project-transfer';
import {
  activeProjectId,
  libraryProjects,
  openLibraryFile,
} from '../projects/project-library';
import type { SavedProject } from '../projects/project-library-storage';
import { keepVersion, reportStorageError } from '../projects/recovery-storage';
import { saveProjectOnDevice } from '../projects/useProjectFiles';
import { fileSnapshot } from './file-snapshot';
import { changeFileSession, fileSession, rememberFileInfo } from './file-session';
import type { FileAction } from './file-session';
/** Writes the project to a file. False when nobody chose one, or when newer edits wait. */
export async function writeNativeFile(
  store: EditorStore,
  bridge: ProjectFileBridge,
  mode: ProjectFileSave['mode'],
): Promise<boolean> {
  const request = { ...projectToWrite(store, mode), mode };
  const info = await bridge.save(request);
  if (!info) {
    changeFileSession({ message: 'Save canceled' });
    return false;
  }
  const unchanged =
    request.projectId === activeProjectId() && request.text === fileSnapshot(store);
  if (mode !== 'export') settle(request.projectId, info);
  if (mode !== 'export' && mode !== 'autosave') keepSaved(store, request, unchanged);
  if (mode !== 'autosave') sayWritten({ info, mode, unchanged });
  return unchanged;
}
/**
 * Home keeps what went into the file, also without autosave: Projects shows it, and the next
 * start may come without the file. Edits made meanwhile are not part of it.
 */
function keepSaved(
  store: EditorStore,
  { projectId, text }: Pick<ProjectFileSave, 'projectId' | 'text'>,
  unchanged: boolean,
): void {
  const { localRecovery, recoveryCount } = store.getState().preferences;
  if (!localRecovery) return;
  try {
    if (unchanged) saveProjectOnDevice(store);
    else keepVersion(projectId, parseProject(text), recoveryCount, 'saved');
  } catch {
    // The file is written, so the save itself has worked.
    reportStorageError();
  }
}
function projectToWrite(
  store: EditorStore,
  mode: ProjectFileSave['mode'],
): Pick<ProjectFileSave, 'projectId' | 'text' | 'replace'> {
  if (mode === 'save' && store.getState().workspace.readOnly)
    throw new Error('Read-only project. Use Save as or Save a copy.');
  const projectId = activeProjectId();
  if (!projectId) throw new Error('Open a project before saving.');
  const replace = mode === 'save' && isTold(projectId);
  return { projectId, text: fileSnapshot(store), ...(replace ? { replace } : {}) };
}
/** The strip has said that Save replaces what was changed outside. "Save and open" has not. */
function isTold(id: string): boolean {
  const { problem, prompt } = fileSession();
  return !prompt && problem?.projectId === id && problem.kind === 'changed';
}
function settle(projectId: string, info: ProjectFileInfo): void {
  rememberFileInfo(projectId, info);
  if (fileSession().problem?.projectId === projectId)
    changeFileSession({ problem: null });
}
interface Written {
  info: ProjectFileInfo;
  mode: 'save' | 'saveAs' | 'export';
  unchanged: boolean;
}
function sayWritten({ info, mode, unchanged }: Written): void {
  const done = {
    save: 'Saved.',
    saveAs: `Saved as ${info.name}.`,
    export: `${info.name} saved as a copy.`,
  }[mode];
  say(unchanged ? done : `${done} Newer edits still need saving.`);
}
/** Says it where someone looks now: in the bar of Settings, or over the drawing. */
export function say(message: string, lasting = false): void {
  changeFileSession({ message });
  if (appSession().page === 'settings') notice.say(message, lasting);
  else notify(message);
}

export async function readNativeFile(
  store: EditorStore,
  bridge: ProjectFileBridge,
  action: 'open' | 'import',
): Promise<void> {
  const choice = await chooseUnchangedFile(store, bridge);
  if (!choice) return;
  const before = activeProjectId() && currentProject(store).name;
  acceptFile(store, choice, action);
  const { name } = currentProject(store);
  const done =
    action === 'open' ? await linked(bridge, choice, name) : importedText(name, before);
  changeAppSession({ page: 'design' });
  say(done);
}
/** The project is open. Links it to the file that it came from, and says how that went. */
async function linked(
  bridge: ProjectFileBridge,
  { ticket }: ProjectFileChoice,
  name: string,
): Promise<string> {
  const projectId = activeProjectId();
  try {
    rememberFileInfo(projectId, await bridge.bind({ projectId, ticket }));
    return `${name} opened.`;
  } catch {
    return `${name} opened, but Home can't save to its file. Use Save as.`;
  }
}
/** Says that an import adds a project and leaves the open one alone. */
export function importedText(name: string, before: string): string {
  const added = `${name} imported as a new project.`;
  return before ? `${added} ${before} is unchanged.` : added;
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
  takeFile(store, linked, file);
}
/** Puts what is in a project's file over the project here, and opens it. */
export function takeFile(
  store: EditorStore,
  linked: SavedProject,
  file: ProjectFile,
): void {
  const current = currentProject(store);
  keepBefore(store, linked, file);
  try {
    openLibraryFile(linked.id, file, current, store.getState().preferences.localRecovery);
  } catch {
    // No room on this device. The project is in memory and in its file.
    openLibraryFile(linked.id, file, current, false);
  }
  store.dispatch(projectFileOpened(file));
  changeAppSession({ selected: '' });
}
/** The file may be older than the project here: what it replaces stays as a version. */
function keepBefore(store: EditorStore, linked: SavedProject, after: ProjectFile): void {
  const { localRecovery, recoveryCount } = store.getState().preferences;
  const before = linked.id === activeProjectId() ? currentProject(store) : linked.file;
  if (localRecovery && JSON.stringify(before) !== JSON.stringify(after))
    keepVersion(linked.id, before, recoveryCount);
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
