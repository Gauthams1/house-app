import { appSession, subscribeAppSession, changeAppSession } from '../app-session';
import { useSyncExternalStore } from 'react';
import type { Element } from '@house/editor-state';
import { useVisibleWorkspace, selectedElement } from '../store/useWorkspace';
/** One stable function: a new identity per render would remount the whole 3D scene. */
function selectElement(id: string): void {
  changeAppSession({ selected: id });
}
export function useEditorSelection(): {
  selected: string;
  select: (id: string) => void;
  element: Element | undefined;
} {
  const { selected } = useSyncExternalStore(subscribeAppSession, appSession, appSession);
  return {
    selected,
    select: selectElement,
    element: selectedElement(useVisibleWorkspace().elements, selected),
  };
}
