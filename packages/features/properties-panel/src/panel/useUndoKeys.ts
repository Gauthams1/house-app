import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';
import { editRedone, editUndone } from '@house/editor-state';
import { useEditorDispatch, usePreferences } from '@house/editor-react';
/** A field that shows what the document holds: nothing half-typed. */
function isCleanField(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement && !('open' in target.dataset);
}
/** In a field without a half-typed entry the undo keys go to the document, not to the text. */
export function useUndoKeys(root: RefObject<HTMLElement | null>): void {
  const { undoKey, redoKey } = usePreferences();
  const dispatch = useEditorDispatch();
  const press = useEffectEvent((event: KeyboardEvent): void => {
    if (!(event.metaKey || event.ctrlKey) || !isCleanField(event.target)) return;
    const key = event.key.toLowerCase();
    const redo = key === redoKey || (event.shiftKey && key === undoKey);
    if (!redo && key !== undoKey) return;
    event.preventDefault();
    dispatch(redo ? editRedone() : editUndone());
  });
  useEffect(() => {
    const element = root.current;
    const listen = (event: KeyboardEvent): void => {
      press(event);
    };
    element?.addEventListener('keydown', listen);
    return (): void => {
      element?.removeEventListener('keydown', listen);
    };
  }, [root]);
}
