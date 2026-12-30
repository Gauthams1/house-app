import { activeLevelChanged, projectFileOpened } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { AppCommand } from '@house/project-model';
import { changeAppSession } from '@house/editor-react';
import {
  activeProjectId,
  libraryProjects,
  saveActiveProject,
  renameLibraryProject,
} from './projects/project-library';
import {
  changeProjectTrash,
  currentProject,
  loadProject,
  openSavedProject,
} from './projects/project-transfer';
import { startingProject } from './projects/starting-project';
export type CommandHandler<T extends AppCommand['type']> = (
  store: EditorStore,
  command: Extract<AppCommand, { type: T }>,
) => void;
export type ProjectCommandType = Extract<AppCommand['type'], `project-${string}`>;
function showDesign(): void {
  changeAppSession({ page: 'design', selected: '' });
}
export const projectHandlers: { [T in ProjectCommandType]: CommandHandler<T> } = {
  'project-open': (store, command) => {
    openSavedProject(store, command.projectId);
    showDesign();
  },
  'project-create': (store, command) => {
    const project = startingProject(
      command.name,
      command.template,
      store.getState().preferences,
    );
    loadProject(store, JSON.stringify(project));
    showDesign();
  },
  'project-import': (store, command) => {
    loadProject(store, JSON.stringify(command.file));
    showDesign();
  },
  'project-save': (store) => {
    saveLocal(store);
  },
  'project-rename': (store, command) => {
    renameProject(store, command.projectId, command.name);
  },
  'project-trash': (store, command) => {
    trashProject(store, command.projectId, true);
  },
  'project-restore': (store, command) => {
    trashProject(store, command.projectId, false);
  },
};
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
function trashProject(store: EditorStore, id: string, trashed: boolean): void {
  if (!libraryProjects().some((p) => p.id === id)) throw new Error('Unknown project.');
  const closes = trashed && id === activeProjectId();
  changeProjectTrash(store, id, trashed);
  if (closes) changeAppSession({ page: 'home', selected: '' });
}
