import { useEffect } from 'react';
import { editUndone, editRedone } from '@house/editor-state';
import { useEditorDispatch } from '../store/useWorkspace';
import { usePreferences } from '../preferences/usePreferences';
export function useEditorShortcuts(hidden: boolean, toggleAssets: () => void): void {
  const p = usePreferences();
  const dispatch = useEditorDispatch();
  useEffect((): (() => void) => {
    function keydown(event: KeyboardEvent): void {
      if (
        hidden ||
        !(event.metaKey || event.ctrlKey) ||
        (event.target instanceof HTMLElement &&
          event.target.closest(
            'input,textarea,select,[contenteditable=true],[role=dialog],[role=alertdialog],[role=menu],[role=slider]',
          ))
      )
        return;
      const actions: Record<string, () => void> = {
        [p.undoKey]: (): void => {
          dispatch(editUndone());
        },
        [p.redoKey]: (): void => {
          dispatch(editRedone());
        },
        [p.assetKey]: toggleAssets,
      };
      const action = actions[event.key.toLowerCase()];
      if (action) {
        event.preventDefault();
        action();
      }
    }
    window.addEventListener('keydown', keydown);
    return (): void => {
      window.removeEventListener('keydown', keydown);
    };
  }, [hidden, p.undoKey, p.redoKey, p.assetKey, toggleAssets, dispatch]);
}
