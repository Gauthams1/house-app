import type { ProjectFileInfo } from '@house/desktop-bridge';
import { useSyncExternalStore } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { activeProjectId, subscribeProjects } from '../projects/project-library';
import { fileSession, subscribeFiles } from './file-session';
import type { FileAction } from './file-session';
import { runFileOperation } from './file-operations';
export type NativeFilesState = ReturnType<typeof fileSession> & {
  id: string;
  info: ProjectFileInfo | null;
  run: (action: FileAction) => Promise<void>;
};
/** The project's file on this computer, and what can be done with files. */
export function useNativeFiles(): NativeFilesState {
  const store = useStore<RootState>();
  const id = useSyncExternalStore(subscribeProjects, activeProjectId);
  const session = useSyncExternalStore(subscribeFiles, fileSession);
  return {
    ...session,
    problem: session.problem?.projectId === id ? session.problem : null,
    id,
    info: session.files[id] ?? null,
    run: (action: FileAction): Promise<void> => runFileOperation(store, action),
  };
}
