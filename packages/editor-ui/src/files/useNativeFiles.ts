import type { ProjectFileInfo } from '@house/desktop-bridge';
import { useSyncExternalStore } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { activeProjectId, subscribeProjects } from '../projects/project-library';
import { fileSession, subscribeFiles } from './file-session';
import type { FileAction } from './file-session';
import { runFileOperation } from './file-operations';
import { useFileSnapshot } from './useFileSnapshot';
import { useFileDirty, useFileLocation } from './useFileLocation';
export type NativeFilesState = ReturnType<typeof fileSession> & {
  id: string;
  dirty: boolean;
  info: ProjectFileInfo | null;
  run: (action: FileAction) => Promise<void>;
};
export function useNativeFiles(): NativeFilesState {
  const store = useStore<RootState>();
  const id = useSyncExternalStore(subscribeProjects, activeProjectId);
  const session = useSyncExternalStore(subscribeFiles, fileSession);
  const text = useFileSnapshot();
  useFileLocation(id);
  const dirty = useFileDirty(id, text, session.files[id]);
  return {
    ...session,
    id,
    dirty,
    info: session.files[id] ?? null,
    run: (action: FileAction): Promise<void> => runFileOperation(store, action),
  };
}
