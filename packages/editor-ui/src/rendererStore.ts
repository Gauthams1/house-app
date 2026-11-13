import { installApplicationCommands } from './native-application-commands';
import { installBuildingCommands } from './native-building-commands';
import { currentProject, trackProjectViews } from './projects/project-transfer';

import {
  activeProjectId,
  initializeProjectLibrary,
  saveActiveProject,
} from './projects/project-library';
import {
  createEditorStore,
  themeChanged,
  gridChanged,
  preferencesChanged,
  projectFileOpened,
  workspacePolicyChanged,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import {
  recoveredProject,
  writeRecovery,
  clearRecovery,
  reportStorageError,
  clearStorageError,
} from './projects/recovery-storage';
function hydrate(store: EditorStore): void {
  try {
    const theme = localStorage.getItem('house-desktop-appearance');
    if (theme === 'light' || theme === 'dark') store.dispatch(themeChanged(theme));
    store.dispatch(gridChanged(localStorage.getItem('house-desktop-grid') !== 'false'));
    store.dispatch(preferencesChanged(readPreferences()));
    hydrateProjects(store);
  } catch {
    return;
  }
}
function hydrateProjects(store: EditorStore): void {
  const fallback = recoveredProject() ?? currentProject(store);
  const file = initializeProjectLibrary(
    fallback,
    store.getState().preferences.localRecovery,
  );
  store.dispatch(projectFileOpened(file));
}
function persist(store: EditorStore): void {
  const state = store.getState();
  const preferences = state.preferences;
  syncNative(store);
  try {
    persistPreferences(store);
    clearStorageError();
    saveActiveProject(
      currentProject(store),
      preferences.localRecovery && preferences.autosave,
    );
    if (!activeProjectId()) return;
    if (!preferences.localRecovery) clearRecovery();
    else if (preferences.autosave)
      writeRecovery(currentProject(store), preferences.recoveryCount);
  } catch {
    reportStorageError();
  }
}
function enforcePolicy(store: EditorStore): void {
  const { preferences, workspace } = store.getState();
  if (
    workspace.maxHistory !== preferences.historyLimit ||
    workspace.readOnly !== (preferences.role === 'reviewer')
  )
    store.dispatch(
      workspacePolicyChanged({
        limit: preferences.historyLimit,
        readOnly: preferences.role === 'reviewer',
      }),
    );
}
export function createRendererStore(): EditorStore {
  const store = createEditorStore();
  installBuildingCommands(store);
  hydrate(store);
  enforcePolicy(store);
  trackProjectViews(store);
  persist(store);
  installApplicationCommands(store);
  store.subscribe((): void => {
    enforcePolicy(store);
    persist(store);
  });
  return store;
}

function readPreferences(): unknown {
  try {
    return JSON.parse(localStorage.getItem('house-preferences') ?? '{}') as unknown;
  } catch {
    return {};
  }
}

function syncNative(store: EditorStore): void {
  const state = store.getState();
  void window.houseDesktop
    ?.syncWorkspace(
      JSON.stringify({
        file: currentProject(store),
        projectId: activeProjectId() || 'no-active-project',
        revision: state.workspace.revision,
        readOnly: state.workspace.readOnly || !activeProjectId(),
      }),
    )
    .catch((): void => {
      return;
    });
  void window.houseDesktop
    ?.syncProject(JSON.stringify(currentProject(store)))
    .catch((): void => {
      return;
    });
}

function persistPreferences(store: EditorStore): void {
  const state = store.getState();
  localStorage.setItem('house-preferences', JSON.stringify(state.preferences));
  localStorage.setItem('house-desktop-appearance', state.ui.theme);
  localStorage.setItem('house-desktop-grid', String(state.ui.showGrid));
}
