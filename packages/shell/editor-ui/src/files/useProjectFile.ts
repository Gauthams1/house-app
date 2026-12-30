import { useEffect } from 'react';
import { usePreferences, useWorkspace } from '@house/editor-react';
import type { EditorStore } from '@house/editor-state';
import { autosaveFile } from './file-operations';
import { changeFileSession, fileSession, rememberFileInfo } from './file-session';
import { fileDigest } from './file-snapshot';
import { fileSaving } from './saving';
import { useFileSnapshot } from './useFileSnapshot';
import type { NativeFilesState } from './useNativeFiles';
/** Finds out which file the project belongs to. */
export function useFileLocation(id: string): void {
  useEffect(() => {
    const bridge = window.houseDesktop?.files;
    if (!bridge || !id) return;
    let live = true;
    void bridge
      .info(id)
      .then((info) => {
        if (live && fileSession().files[id] === undefined) rememberFileInfo(id, info);
      })
      .catch(() => {
        if (live) changeFileSession({ message: 'File location unavailable' });
      });
    return (): void => {
      live = false;
    };
  }, [id]);
}
/** Compares the project with its file after every change. */
export function useFileChanges({ info }: NativeFilesState): void {
  const text = useFileSnapshot();
  useEffect(() => {
    let live = true;
    const tell = (dirty: boolean): void => {
      if (live && fileSession().dirty !== dirty) changeFileSession({ dirty });
    };
    if (!info) tell(false);
    else
      void fileDigest(text).then(
        (digest) => {
          tell(digest !== info.digest);
        },
        () => {
          tell(true);
        },
      );
    return (): void => {
      live = false;
    };
  }, [text, info]);
}
/** How long a project must rest before it is written, in milliseconds. */
const REST = 900;
export function useFileAutosave(store: EditorStore, files: NativeFilesState): void {
  const text = useFileSnapshot();
  const { autosave } = usePreferences();
  const { readOnly } = useWorkspace();
  const { info: file, dirty, problem, busy, prompt } = files;
  const failed = problem !== null;
  const due =
    file !== null &&
    !(readOnly || busy || prompt) &&
    fileSaving({ file, dirty, autosave, failed }) === 'saving';
  useEffect(() => {
    if (!due) return;
    const timer = setTimeout(() => void autosaveFile(store), REST);
    return (): void => {
      clearTimeout(timer);
    };
  }, [due, text, store]);
}
