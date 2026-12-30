import { useEffect, useEffectEvent } from 'react';
import { shortcutOf } from '@house/editor-react';
import type { EditorStore } from '@house/editor-state';
import type { MenuAction } from '@house/desktop-bridge';
import { prepareToClose, runFileOperation } from './file-operations';
import type { NativeFilesState } from './useNativeFiles';
import { changeFileSession } from './file-session';
const ON_TOP = '[role=dialog][data-open],[role=alertdialog][data-open]';
/** Takes the value that someone is typing. */
function takeTyped(): void {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
/** Not while a dialog waits for an answer. */
function isReady(): boolean {
  if (document.querySelector(ON_TOP)) return false;
  takeTyped();
  return true;
}
/** Undo in the menu does what its key does at this place: in the project, or in a text. */
function pressUndo(store: EditorStore, action: 'undo' | 'redo'): void {
  const { undoKey: key } = store.getState().preferences;
  const shiftKey = action === 'redo';
  const init = { key, shiftKey, metaKey: true, bubbles: true, cancelable: true };
  const place = document.activeElement ?? document.body;
  if (!place.dispatchEvent(new KeyboardEvent('keydown', init))) return;
  // The undo of a field itself. A page has no newer way to ask for it.
  const text: { execCommand: (command: string) => boolean } = document;
  text.execCommand(action);
}
function follow(store: EditorStore, action: MenuAction): void {
  if (action === 'undo' || action === 'redo') pressUndo(store, action);
  else if (action === 'close') {
    takeTyped();
    void prepareToClose(store);
  } else if (isReady()) void runFileOperation(store, action);
}
/** What the desktop app asks for: its menu, by mouse or by key, or a window that closes. */
export function useFileMenuEvents(store: EditorStore): void {
  useEffect(
    () =>
      window.houseDesktop?.files?.onAction?.((action): void => {
        follow(store, action);
      }),
    [store],
  );
}
/** The same keys in a browser, which has no menu for them. They work while someone types. */
export function useFileKeys(actions: Record<string, () => void>): void {
  const press = useEffectEvent((event: KeyboardEvent): void => {
    const action = event.defaultPrevented ? undefined : actions[shortcutOf(event)];
    if (!action) return;
    event.preventDefault();
    if (isReady()) action();
  });
  useEffect(() => {
    if (window.houseDesktop?.files) return;
    const listen = (event: KeyboardEvent): void => {
      press(event);
    };
    window.addEventListener('keydown', listen);
    return (): void => {
      window.removeEventListener('keydown', listen);
    };
  }, []);
}
/** A file that was opened in the Finder, once Home can take it. */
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
