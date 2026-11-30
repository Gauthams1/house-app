import { decodeHouseFile, MAX_HOUSE_FILE_BYTES } from '@house/project-model';
import { useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState, EditorStore } from '@house/editor-state';
import { currentProject, downloadHouseProject, loadProject } from './project-transfer';
import { checkpoints, storageError, writeRecovery } from './recovery-storage';
import { saveActiveProject } from './project-library';
export function useProjectFiles(onOpened?: () => void): {
  message: string;
  save: () => void;
  backup: () => void;
  restore: () => void;
  open: (file: File | undefined) => Promise<void>;
} {
  const store = useStore<RootState>();
  const [message, setMessage] = useState('');
  async function open(file: File | undefined): Promise<void> {
    try {
      if (!file) return;
      if (file.size > MAX_HOUSE_FILE_BYTES) throw new Error('Too large');
      loadProject(store, await decodeHouseFile(new Uint8Array(await file.arrayBuffer())));
      setMessage('Project opened');
      onOpened?.();
    } catch {
      setMessage('Invalid project. Current model was kept.');
    }
  }
  function restore(): void {
    try {
      const previous = checkpoints()[0];
      if (!previous) throw new Error('No checkpoint');
      loadProject(store, previous, 'restore');
      setMessage('Previous checkpoint restored');
    } catch {
      setMessage('No valid recovery checkpoint available');
    }
  }
  function save(): void {
    try {
      setMessage(saveProjectOnDevice(store));
    } catch {
      setMessage('Could not save. Export a project backup.');
    }
  }
  function backup(): void {
    void downloadHouseProject(currentProject(store)).then(
      () => {
        setMessage('Project backup downloaded');
      },
      () => {
        setMessage('Could not export project backup');
      },
    );
  }
  return { message: message || storageError(), save, backup, restore, open };
}

function saveProjectOnDevice(store: EditorStore): string {
  saveActiveProject(currentProject(store), store.getState().preferences.localRecovery);
  writeRecovery(currentProject(store), store.getState().preferences.recoveryCount);
  return storageError() || 'Saved on this device';
}
