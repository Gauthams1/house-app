import { useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { changeProjectTrash } from './project-transfer';
/** `change` moves a project to Trash or back, and says whether it could. */
export function useProjectTrash(): {
  change: (id: string, trashed: boolean) => boolean;
  message: string;
} {
  const store = useStore<RootState>();
  const [message, setMessage] = useState('');
  function change(id: string, trashed: boolean): boolean {
    try {
      if (store.getState().workspace.readOnly)
        throw new Error('Reviewers cannot change projects.');
      changeProjectTrash(store, id, trashed);
      setMessage('');
      return true;
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not change the project.',
      );
      return false;
    }
  }
  return { change, message };
}
