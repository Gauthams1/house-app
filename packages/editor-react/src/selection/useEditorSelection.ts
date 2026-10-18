import { appSession, subscribeAppSession, changeAppSession } from '../app-session';
import { useSyncExternalStore } from 'react';
import type { Element } from '@house/editor-state';
import { useVisibleWorkspace, selectedElement } from '../store/useWorkspace';
export function useEditorSelection(): {
  selected: string;
  select: (id: string) => void;
  element: Element | undefined;
} {
  const { selected } = useSyncExternalStore(subscribeAppSession, appSession);
  const select = (id: string): void => {
    changeAppSession({ selected: id });
  };
  return {
    selected,
    select,
    element: selectedElement(useVisibleWorkspace().elements, selected),
  };
}
