import { decodeHouseFile, MAX_HOUSE_FILE_BYTES } from '@house/project-model';
import { useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState, EditorStore } from '@house/editor-state';
import { currentProject, downloadHouseProject, loadProject } from './project-transfer';
import { storageError, writeRecovery } from './recovery-storage';
import { activeProjectId, saveActiveProject } from './project-library';
import { LibraryError } from './project-library-storage';
export function useProjectFiles(onOpened?: () => void): {
  message: string;
  save: () => void;
  backup: () => void;
  open: (file: File | undefined) => Promise<void>;
} {
  const store = useStore<RootState>();
  const [message, setMessage] = useState('');
  async function open(file: File | undefined): Promise<void> {
    if (!file) return;
    try {
      loadProject(store, await projectText(file));
      setMessage('Project opened');
      onOpened?.();
    } catch (error) {
      setMessage(error instanceof LibraryError ? error.message : NOT_A_PROJECT);
    }
  }
  function save(): void {
    try {
      setMessage(saveProjectOnDevice(store));
    } catch {
      setMessage('Could not save. Save a copy of your project.');
    }
  }
  function backup(): void {
    void downloadHouseProject(currentProject(store)).then(
      () => {
        setMessage('Copy saved');
      },
      () => {
        setMessage('Could not save a copy');
      },
    );
  }
  return { message: message || storageError(), save, backup, open };
}

const NOT_A_PROJECT =
  'This file could not be opened. Choose a complete .house or .json project file.';
async function projectText(file: File): Promise<string> {
  if (file.size > MAX_HOUSE_FILE_BYTES) throw new Error('Too large');
  return decodeHouseFile(new Uint8Array(await file.arrayBuffer()));
}

/** Saves the open project on this device now, and keeps it as an earlier version. */
export function saveProjectOnDevice(store: EditorStore): string {
  if (!activeProjectId()) return 'Open a project first.';
  saveActiveProject(currentProject(store), store.getState().preferences.localRecovery);
  keepSavedVersion(store);
  return storageError() || 'Saved on this device';
}
export function keepSavedVersion(store: EditorStore): void {
  const { localRecovery, recoveryCount } = store.getState().preferences;
  if (localRecovery) writeRecovery(currentProject(store), recoveryCount, 'saved');
}
