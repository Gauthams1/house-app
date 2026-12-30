import { activeLevelChanged, editRedone, editUndone } from '@house/editor-state';
import { floorBeside } from '../levels/floors';
import { usePreferences } from '../preferences/usePreferences';
import { useEditorStore } from '../store/useWorkspace';
import { useShortcuts } from './useShortcuts';
/** Undo, redo and the way from floor to floor, with the keys chosen in Settings. */
export function useDocumentShortcuts(active: boolean): void {
  const { undoKey, redoKey } = usePreferences();
  const store = useEditorStore();
  const go = (steps: number): void => {
    const { building, activeLevel } = store.getState().workspace;
    const floor = floorBeside(building, activeLevel, steps);
    if (floor) store.dispatch(activeLevelChanged(floor.id));
  };
  const redo = (): void => {
    store.dispatch(editRedone());
  };
  useShortcuts(active, {
    [`⌘${undoKey}`]: (): void => {
      store.dispatch(editUndone());
    },
    [`⌘${redoKey}`]: redo,
    [`⇧⌘${undoKey}`]: redo,
    '⌘[': (): void => {
      go(-1);
    },
    '⌘]': (): void => {
      go(1);
    },
  });
}
