import { activeLevelChanged, projectFileOpened } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { AppCommand } from '@house/project-model';
import { changeAppSession } from '@house/editor-react';
import {
  activeProjectId,
  libraryProjects,
  saveActiveProject,
  setProjectTrashed,
  renameLibraryProject,
} from './projects/project-library';
import {
  currentProject,
  loadProject,
  openSavedProject,
} from './projects/project-transfer';
import { startingProject } from './projects/starting-project';
export function applicationProjectAction(
  store: EditorStore,
  command: AppCommand,
): boolean {
  switch (command.type) {
    case 'project-open':
      openSavedProject(store, command.projectId);
      break;
    case 'project-create':
      loadProject(
        store,
        JSON.stringify(
          startingProject(command.name, command.template, store.getState().preferences),
        ),
      );
      break;
    case 'project-import':
      loadProject(store, JSON.stringify(command.file));
      break;
    case 'project-save':
      saveLocal(store);
      return true;
    case 'project-rename':
      renameProject(store, command.projectId, command.name);
      return true;
    case 'project-trash':
      changeTrash(store, command.projectId, true);
      return true;
    case 'project-restore':
      changeTrash(store, command.projectId, false);
      return true;
    default:
      return false;
  }
  changeAppSession({ page: 'design', selected: '' });
  return true;
}
function saveLocal(store: EditorStore): void {
  if (!activeProjectId()) throw new Error('Open a project first.');
  if (!store.getState().preferences.localRecovery)
    throw new Error('Enable local project storage in Settings before saving.');
  saveActiveProject(currentProject(store), true);
}
function renameProject(store: EditorStore, id: string, name: string): void {
  renameLibraryProject(
    id,
    name,
    currentProject(store),
    store.getState().preferences.localRecovery,
  );
  if (id !== activeProjectId()) return;
  const floor = store.getState().workspace.activeLevel;
  store.dispatch(projectFileOpened({ ...currentProject(store), name }));
  store.dispatch(activeLevelChanged(floor));
}
function changeTrash(store: EditorStore, id: string, trashed: boolean): void {
  if (!libraryProjects().some((p) => p.id === id)) throw new Error('Unknown project.');
  const active = id === activeProjectId();
  setProjectTrashed(
    id,
    trashed,
    currentProject(store),
    store.getState().preferences.localRecovery,
  );
  if (!active || !trashed) return;
  store.dispatch(
    projectFileOpened({ version: 1, name: 'No project open', elements: [] }),
  );
  changeAppSession({ page: 'home', selected: '' });
}
