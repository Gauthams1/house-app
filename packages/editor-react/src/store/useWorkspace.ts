import { useDispatch, useSelector, useStore } from 'react-redux';
import type { AppDispatch, Element, RootState, EditorStore } from '@house/editor-state';
export function useWorkspace(): RootState['workspace'] {
  return useSelector((state: RootState): RootState['workspace'] => state.workspace);
}
export function useEditorDispatch(): AppDispatch {
  return useDispatch<AppDispatch>();
}
export function selectedElement(elements: Element[], id: string): Element | undefined {
  return elements.find((element): boolean => element.id === id);
}

export function useVisibleWorkspace(): RootState['workspace'] {
  const state = useWorkspace();
  return {
    ...state,
    elements: state.elements.filter(
      (e): boolean => !state.building || (e.levelId ?? 'G') === state.activeLevel,
    ),
  };
}

export function useEditorStore(): EditorStore {
  return useStore<RootState>();
}
