import { useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { projectFileOpened } from '@house/editor-state';
import { activeProjectId, setProjectTrashed } from './project-library';
import { currentProject } from './project-transfer';
import type { SavedProject } from './project-library-storage';
export function useProjectTrash(
  project: SavedProject,
  restore: boolean,
  close: () => void,
): { confirm: () => void; message: string } {
  const store = useStore<RootState>();
  const [message, setMessage] = useState('');
  function confirm(): void {
    try {
      if (store.getState().workspace.readOnly)
        throw new Error('Reviewer cannot change the project library.');
      const wasActive = activeProjectId() === project.id;
      setProjectTrashed(
        project.id,
        !restore,
        currentProject(store),
        store.getState().preferences.localRecovery,
      );
      if (wasActive && !restore)
        store.dispatch(
          projectFileOpened({ version: 1, name: 'No project open', elements: [] }),
        );
      close();
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>('.project-trash [data-slot=collapsible-trigger]')
          ?.focus(),
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Project change failed.');
    }
  }
  return { confirm, message };
}
