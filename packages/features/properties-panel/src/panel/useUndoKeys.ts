import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';
import { editRedone, editUndone } from '@house/editor-state';
import {
  followTyping,
  stepHere,
  useEditorDispatch,
  usePreferences,
} from '@house/editor-react';
/** The undo keys in the fields of a panel: for what is half typed there, then for the project. */
export function useUndoKeys(root: RefObject<HTMLElement | null>): void {
  const { undoKey, redoKey } = usePreferences();
  const dispatch = useEditorDispatch();
  const press = useEffectEvent((event: KeyboardEvent): void => {
    if (!event.metaKey && !event.ctrlKey) return;
    const key = event.key.toLowerCase();
    const redo = key === redoKey || (event.shiftKey && key === undoKey);
    if (!redo && key !== undoKey) return;
    event.preventDefault();
    stepHere(redo ? 'redo' : 'undo', () => {
      dispatch(redo ? editRedone() : editUndone());
    });
  });
  useEffect(() => {
    const over = new AbortController();
    const listen = (event: KeyboardEvent): void => {
      press(event);
    };
    root.current?.addEventListener('keydown', listen, { signal: over.signal });
    const stop = followTyping();
    return (): void => {
      over.abort();
      stop();
    };
  }, [root]);
}
