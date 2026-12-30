import { useSyncExternalStore } from 'react';
import { notify, useEditorStore, usePreferences } from '@house/editor-react';
import type { EditorStore } from '@house/editor-state';
import { projectsUnsaved, subscribeUnsaved } from '../projects/project-library';
import { currentProject, downloadHouseProject } from '../projects/project-transfer';
import { storageError, subscribeStorage } from '../projects/recovery-storage';
import { saveProjectOnDevice } from '../projects/useProjectFiles';
import { deviceSaving, fileFailure, fileSaving } from './saving';
import type { SavingFailure, SavingState } from './saving';
import { useNativeFiles } from './useNativeFiles';
export interface Saving {
  state: SavingState;
  failure: SavingFailure | null;
  /** The path of the project's file, or where the project is kept without one. */
  place: string;
  /** Home may keep the project where it is now. Without that only a copy helps. */
  keeps: boolean;
  save: () => void;
  saveCopy: () => void;
}
/** Where the open project is kept, whether all of it is there, and how to put it there. */
export function useSaving(): Saving {
  const store = useEditorStore();
  const { autosave, localRecovery } = usePreferences();
  const { info: file, dirty, problem, run } = useNativeFiles();
  const device = useDeviceSaving();
  const inApp = Boolean(window.houseDesktop?.files);
  const failed = problem !== null;
  return {
    state: file ? fileSaving({ file, dirty, autosave, failed }) : device.state,
    failure: problem
      ? fileFailure(problem, { file, autosave })
      : file
        ? null
        : device.failure,
    place:
      file?.path ?? (inApp ? 'Not saved to a file' : 'In this browser, on this device'),
    keeps: inApp || localRecovery,
    save: (): void => {
      if (inApp) void run('save');
      else saveHere(store);
    },
    saveCopy: (): void => {
      if (inApp) void run('export');
      else void downloadCopy(store);
    },
  };
}
function useDeviceSaving(): Pick<Saving, 'state' | 'failure'> {
  const { autosave, localRecovery: keeps } = usePreferences();
  const pending = useSyncExternalStore(subscribeUnsaved, projectsUnsaved);
  const text = useSyncExternalStore(subscribeStorage, storageError);
  const state = deviceSaving({ keeps, autosave, pending, failed: text !== '' });
  // In the desktop app the project can go into a file instead.
  const retry = window.houseDesktop?.files ? 'Save to a file…' : 'Try again';
  const failure = { title: 'Saving failed.', text, retry };
  return { state, failure: text ? failure : null };
}
function saveHere(store: EditorStore): void {
  try {
    const said = saveProjectOnDevice(store);
    if (!storageError()) notify(said);
  } catch {
    notify("Home can't save on this device. Save a copy of your project.");
  }
}
async function downloadCopy(store: EditorStore): Promise<void> {
  const file = currentProject(store);
  try {
    if (await downloadHouseProject(file)) notify(`${file.name}.house saved as a copy.`);
  } catch {
    notify("Home can't save a copy of this project.");
  }
}
