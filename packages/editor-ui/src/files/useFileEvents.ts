import { useEffect } from 'react';
import type { EditorStore } from '@house/editor-state';
import { runFileOperation } from './file-operations';
import type { NativeFilesState } from './useNativeFiles';
import { changeFileSession } from './file-session';
export function useFileMenuEvents(store: EditorStore): void {
  useEffect(
    () =>
      window.houseDesktop?.files?.onAction?.((action): void => {
        if (
          document.querySelector('[role=dialog][data-open],[role=alertdialog][data-open]')
        )
          return;
        const focused = document.activeElement;
        if (focused instanceof HTMLElement) focused.blur();
        void runFileOperation(store, action);
      }),
    [store],
  );
}
export function usePendingFiles(store: EditorStore, files: NativeFilesState): void {
  useEffect(() => {
    if (files.busy || files.prompt) return;
    let live = true;
    void window.houseDesktop?.files
      ?.hasPending?.()
      .then((pending) => {
        if (pending && live) void runFileOperation(store, 'open');
      })
      .catch((error: unknown) => {
        if (live)
          changeFileSession({
            message:
              error instanceof Error ? error.message : 'Could not open requested file',
          });
      });
    return (): void => {
      live = false;
    };
  }, [store, files.busy, files.prompt, files.id]);
}
