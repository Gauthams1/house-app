import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { useNativeFiles } from './useNativeFiles';
import { FileSwitchPrompt } from './FileSwitchPrompt';
import { useFileMenuEvents, usePendingFiles } from './useFileEvents';
import { useFileAutosave, useFileChanges, useFileLocation } from './useProjectFile';
/** What the desktop app does with project files, whatever page is on screen. */
export function ProjectFileController(): ReactElement | null {
  const store = useStore<RootState>();
  const files = useNativeFiles();
  useFileLocation(store, files.id);
  useFileChanges(files);
  useFileAutosave(store, files);
  useFileMenuEvents(store);
  usePendingFiles(store, files);
  return files.prompt ? <FileSwitchPrompt files={files} /> : null;
}
