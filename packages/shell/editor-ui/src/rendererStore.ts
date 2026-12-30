import { installApplicationCommands } from './native-application-commands';
import { installBuildingCommands } from './native-building-commands';
import {
  currentProject,
  noProject,
  trackProjectViews,
} from './projects/project-transfer';

import {
  activeProjectId,
  initializeProjectLibrary,
  libraryProjects,
  saveActiveProject,
} from './projects/project-library';
import {
  createEditorStore,
  themeChanged,
  gridChanged,
  dimensionsChanged,
  preferencesChanged,
  projectFileOpened,
  workspacePolicyChanged,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { keepReplacedHouses } from './projects/restore-version';
import {
  recoveredProject,
  writeRecovery,
  clearRecovery,
  keepOpened,
  reportStorageError,
  clearStorageError,
} from './projects/recovery-storage';
function hydrate(store: EditorStore): void {
  try {
    const theme = localStorage.getItem('house-desktop-appearance');
    if (theme === 'light' || theme === 'dark') store.dispatch(themeChanged(theme));
    store.dispatch(gridChanged(localStorage.getItem('house-desktop-grid') !== 'false'));
    const dimensions = localStorage.getItem('house-desktop-dimensions');
    store.dispatch(dimensionsChanged(dimensions !== 'false'));
    store.dispatch(preferencesChanged(readPreferences()));
    hydrateProjects(store);
  } catch {
    return;
  }
}
function hydrateProjects(store: EditorStore): void {
  const fallback = recoveredProject() ?? currentProject(store);
  const { localRecovery } = store.getState().preferences;
  try {
    const file = initializeProjectLibrary(fallback, localRecovery);
    store.dispatch(projectFileOpened(activeProjectId() ? file : noProject));
  } catch {
    // The list of projects cannot be read or written: the project that is open in it goes on.
    const open = libraryProjects().find(({ id }) => id === activeProjectId());
    store.dispatch(projectFileOpened(structuredClone(open?.file ?? fallback)));
  }
}
function persist(store: EditorStore): void {
  syncNative(store);
  try {
    try {
      persistPreferences(store);
    } finally {
      // Settings that cannot be kept are no reason to lose the project.
      clearStorageError();
      keepProject(store);
    }
  } catch {
    reportStorageError();
  }
}
function keepProject(store: EditorStore): void {
  const { localRecovery, autosave, recoveryCount } = store.getState().preferences;
  const file = currentProject(store);
  // First the list, which refuses everything while Home cannot read it.
  saveActiveProject(file, localRecovery && autosave);
  if (localRecovery) keepOpened(file, recoveryCount);
  if (!activeProjectId()) return;
  if (!localRecovery) clearRecovery();
  else if (autosave) writeRecovery(file, recoveryCount);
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
  keepReplacedHouses(store);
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
  localStorage.setItem('house-desktop-dimensions', String(state.ui.showDimensions));
}
