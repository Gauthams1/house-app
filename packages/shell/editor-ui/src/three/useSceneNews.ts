import { useCallback, useMemo } from 'react';
import { useEditorDispatch, useEditorStore } from '@house/editor-react';
import { activeLevelChanged, spatialGestureCommitted } from '@house/editor-state';
import type { SceneActions } from '@house/scene';
import { usePassing } from './usePassing';
export interface SceneNews {
  /** What a drag is doing. */
  message: string;
  /** Number of model files on their way, and of those that could not be read. */
  loading: number;
  missing: number;
  actions: Omit<SceneActions, 'lost'>;
}
const quiet = { loading: 0, missing: 0 };
/** What the picture tells the workspace: selections, moves and how loading goes. */
export function useSceneNews(select: (id: string) => void): SceneNews {
  const dispatch = useEditorDispatch();
  const [message, setMessage] = usePassing('', 6000);
  const [furniture, setFurniture] = usePassing(quiet, 8000);
  const selectInModel = useSelectInModel(select);
  const actions = useMemo(
    (): SceneNews['actions'] => ({
      select: selectInModel,
      commit: (revision, element): void => {
        dispatch(spatialGestureCommitted({ revision, element }));
      },
      status: setMessage,
      furniture: (loading, missing): void => {
        setFurniture({ loading, missing: missing.length });
      },
    }),
    [selectInModel, dispatch, setMessage, setFurniture],
  );
  return { message, ...furniture, actions };
}
/** The current floor follows a click in 3D, so the panels show what was clicked. */
function useSelectInModel(select: (id: string) => void): (id: string) => void {
  const store = useEditorStore();
  return useCallback(
    (id) => {
      const { elements, building, activeLevel } = store.getState().workspace;
      const element = elements.find((e) => e.id === id);
      const level = element?.levelId ?? 'G';
      if (element && building && level !== activeLevel)
        store.dispatch(activeLevelChanged(level));
      select(id);
    },
    [store, select],
  );
}
