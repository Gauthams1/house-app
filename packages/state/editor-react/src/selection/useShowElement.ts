import { useCallback } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import { changeAppSession } from '../app-session';
import { useEditorStore } from '../store/useWorkspace';
/** Selects an element and first opens its floor when another one is shown. */
export function useShowElement(): (id: string, floor?: string) => void {
  const store = useEditorStore();
  return useCallback(
    (id, floor): void => {
      const { building, activeLevel } = store.getState().workspace;
      if (building && floor && floor !== activeLevel)
        store.dispatch(activeLevelChanged(floor));
      changeAppSession({ selected: id });
    },
    [store],
  );
}
