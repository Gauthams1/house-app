import { encodeHouseFile } from '@house/project-model';
import { appSession, changeAppSession, subscribeAppSession } from '@house/editor-react';
import { preserveUnreadableRecovery } from './unreadable-recovery';
import { activeLevelChanged, parseProject, projectFileOpened } from '@house/editor-state';
import type { EditorStore, ProjectFile, RootState } from '@house/editor-state';
import {
  activeProjectId,
  createLibraryProject,
  openLibraryProject,
  setProjectTrashed,
} from './project-library';
import {
  LibraryError,
  readViews,
  resolveView,
  writeViews,
} from './project-library-storage';
import type { Views } from './project-library-storage';
export function currentProject(store: EditorStore): ProjectFile {
  return projectIn(store.getState());
}
export function projectIn(state: RootState): ProjectFile {
  return {
    version: 1,
    name: state.preferences.projectName,
    elements: state.workspace.elements,
    ...(state.workspace.building ? { building: state.workspace.building } : {}),
  };
}
/** Adds a project from its text and opens it. The one that was open stays as it is. */
export function loadProject(store: EditorStore, text: string): void {
  const file = parseProject(text);
  if (!preserveUnreadableRecovery())
    throw new LibraryError('There is no room to keep the unreadable data.');
  createLibraryProject(
    file,
    currentProject(store),
    store.getState().preferences.localRecovery,
  );
  store.dispatch(projectFileOpened(file));
  changeAppSession({ selected: '' });
}
/** Opens a project of the list. The open one goes on as it is, with its undo steps. */
export function openSavedProject(store: EditorStore, id: string): void {
  if (id === activeProjectId()) return;
  const file = openLibraryProject(
    id,
    currentProject(store),
    store.getState().preferences.localRecovery,
  );
  store.dispatch(projectFileOpened(file));
  changeAppSession({ selected: '' });
}
/** What the editor holds while no project is open. */
export const noProject: ProjectFile = {
  version: 1,
  name: 'No project open',
  elements: [],
};
/** Moves a project to Trash or back. Trashing the open project closes it. */
export function changeProjectTrash(
  store: EditorStore,
  id: string,
  trashed: boolean,
): void {
  const closes = trashed && id === activeProjectId();
  setProjectTrashed(
    id,
    trashed,
    currentProject(store),
    store.getState().preferences.localRecovery,
  );
  if (closes) store.dispatch(projectFileOpened(noProject));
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
let stopTracking: (() => void) | undefined;
interface ViewTracker {
  views: Views;
  tracked: string;
  restoring: boolean;
}
function restoreView(store: EditorStore, tracker: ViewTracker, id: string): void {
  const levels = store.getState().workspace.building?.levels ?? [];
  const target = resolveView(
    tracker.views[id],
    levels.map((level): string => level.id),
  );
  tracker.restoring = true;
  try {
    if (target.level) store.dispatch(activeLevelChanged(target.level));
    changeAppSession({ view: target.view });
  } finally {
    tracker.restoring = false;
  }
}
function rememberView(store: EditorStore, tracker: ViewTracker, id: string): void {
  const level = store.getState().workspace.activeLevel;
  const view = appSession().view;
  const known = tracker.views[id];
  if (known?.level === level && known.view === view) return;
  tracker.views[id] = { level, view, at: Date.now() };
  if (store.getState().preferences.localRecovery) writeViews(tracker.views);
}
function syncView(store: EditorStore, tracker: ViewTracker): void {
  const id = activeProjectId();
  if (tracker.restoring || !id) return;
  if (id === tracker.tracked) {
    rememberView(store, tracker, id);
    return;
  }
  tracker.tracked = id;
  restoreView(store, tracker, id);
}
/**
 * Remembers each project's floor and plan/3D view under its stable library ID and
 * restores them when that project opens. View state never enters the document, the
 * undo history or the saved project; unreadable or outdated memory falls back to the
 * project's default floor and the plan view.
 */
export function trackProjectViews(store: EditorStore): void {
  stopTracking?.();
  const tracker: ViewTracker = { views: readViews(), tracked: '', restoring: false };
  const sync = (): void => {
    syncView(store, tracker);
  };
  const stops = [store.subscribe(sync), subscribeAppSession(sync)];
  stopTracking = (): void => {
    for (const stop of stops) stop();
  };
  sync();
}
