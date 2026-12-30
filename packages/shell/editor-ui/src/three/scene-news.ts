import { useCallback, useEffect, useMemo, useState } from 'react';
import { useEditorDispatch, useEditorStore } from '@house/editor-react';
import { activeLevelChanged, spatialGestureCommitted } from '@house/editor-state';
import type { BuildingView, SceneActions, SpatialViewState } from '@house/scene';
import { viewName } from './views';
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
/** A value that goes back to where it started after a while without news. */
function usePassing<T>(rest: T, time: number): [T, (value: T) => void] {
  const [initial] = useState(rest);
  const [value, setValue] = useState(rest);
  useEffect(() => {
    if (value === initial) return;
    const timer = setTimeout((): void => {
      setValue(initial);
    }, time);
    return (): void => {
      clearTimeout(timer);
    };
  }, [value, initial, time]);
  return [value, setValue];
}
export interface HintState {
  mode: SpatialViewState['mode'];
  view: BuildingView;
  /** Width of the drawing in pixels. */
  width: number;
  /** What a drag is doing. */
  message: string;
  /** Number of model files on their way. */
  loading: number;
  /** Number of model files that could not be read. */
  missing: number;
  /** There is a picture to turn and to move things in. */
  drawn: boolean;
}
const hints = {
  orbit: {
    long: 'Drag to orbit, right-drag to pan, scroll to zoom.',
    short: 'Drag to orbit.',
  },
  move: {
    long: 'Drag an element to move it. Drag the table to pan.',
    short: 'Drag an element to move it.',
  },
};
/** The one sentence under the picture: what happens now, or what you can do. */
export function threeHint(state: HintState): string {
  const { mode, view, width, drawn } = state;
  const news = drawn ? newsOf(state) : '';
  if (news) return width < 800 ? firstSentence(news) : news;
  if (!drawn || width < 600) return viewName(view);
  return width < 800 ? hints[mode].short : hints[mode].long;
}
function newsOf({ message, loading, missing }: HintState): string {
  if (message) return message;
  if (loading > 0) return 'Loading furniture…';
  if (missing === 1) return 'A model file is missing. A box of its size stands in.';
  return missing > 1
    ? `${String(missing)} model files are missing. Boxes of their size stand in.`
    : '';
}
/** The strip shows a sentence only when all of it fits, so a narrow one gets less. */
function firstSentence(text: string): string {
  const [first = text, rest] = text.split('. ');
  return rest === undefined ? first : first + '.';
}
