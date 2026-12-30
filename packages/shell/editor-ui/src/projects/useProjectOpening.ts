import { useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { shownText } from './project-library-storage';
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
      setMessage(shownText(error, 'Could not open the project.'));
    }
  }
  return { open, message };
}
