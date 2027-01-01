import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';
import { editRedone, editUndone } from '@house/editor-state';
import { undoPlace, useEditorDispatch, usePreferences } from '@house/editor-react';
/** A key for the document, although it was pressed in a field. */
function isForDocument({ target, metaKey, ctrlKey }: KeyboardEvent): boolean {
  return (
    (metaKey || ctrlKey) && target instanceof Element && undoPlace(target) === 'project'
  );
}
/** In a field without a half-typed entry the undo keys go to the document, not to the text. */
export function useUndoKeys(root: RefObject<HTMLElement | null>): void {
  const { undoKey, redoKey } = usePreferences();
  const dispatch = useEditorDispatch();
  const press = useEffectEvent((event: KeyboardEvent): void => {
    if (!isForDocument(event)) return;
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
