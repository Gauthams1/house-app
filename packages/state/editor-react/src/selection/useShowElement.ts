import { useCallback, useSyncExternalStore } from 'react';
import { activeLevelChanged } from '@house/editor-state';
import { changeAppSession } from '../app-session';
import { Observable } from '../observable';
import { useEditorStore } from '../store/useWorkspace';
const asked = new Observable(0);
/** Selects an element on whatever floor it is, and has the drawing bring it into view. */
export function useShowElement(): (id: string, floor?: string) => void {
  const store = useEditorStore();
  return useCallback(
    (id, floor): void => {
      const { building, activeLevel } = store.getState().workspace;
      if (building && floor && floor !== activeLevel)
        store.dispatch(activeLevelChanged(floor));
      changeAppSession({ selected: id });
      asked.update((times) => times + 1);
    },
    [store],
  );
}
/** Goes up each time an element is asked for that way, also when it is selected already. */
export function useTimesShown(): number {
  return useSyncExternalStore(asked.subscribe, asked.get);
}
