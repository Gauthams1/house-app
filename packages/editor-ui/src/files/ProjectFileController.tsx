import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { useNativeFiles } from './useNativeFiles';
import { FileSwitchPrompt } from './FileSwitchPrompt';
import { useFileMenuEvents, usePendingFiles } from './useFileEvents';
export function ProjectFileController(): ReactElement | null {
  const store = useStore<RootState>();
  const files = useNativeFiles();
  useFileMenuEvents(store);
  usePendingFiles(store, files);
  return files.prompt ? <FileSwitchPrompt files={files} /> : null;
}
