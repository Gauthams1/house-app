import { useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { openSavedProject } from './project-transfer';
export function useProjectOpening(onOpened: () => void): {
  open: (id: string) => void;
  message: string;
} {
  const [message, setMessage] = useState('');
  const store = useStore<RootState>();
  function open(id: string): void {
    try {
      openSavedProject(store, id);
      onOpened();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not open project.');
    }
  }
  return { open, message };
}
