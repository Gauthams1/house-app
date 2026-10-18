import type { BuildingView } from './BuildingViewControls';
import { usePreferences } from '@house/editor-react';
import { useMemo } from 'react';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
import { spatialGestureCommitted } from '@house/editor-state';
import { useIsDark } from '@house/editor-react';
import type { SceneActions, SpatialViewState } from './three/scene-types';
export function useThreeState(
  selected: string,
  mode: SpatialViewState['mode'],
  buildingView: BuildingView = 'active',
): SpatialViewState {
  const {
    elements: allElements,
    revision,
    readOnly,
    building,
    activeLevel,
  } = useWorkspace();
  const elements = useMemo(
    () =>
      allElements.filter((e): boolean =>
        visibleInBuilding(e, { building: !!building, buildingView, activeLevel }),
      ),
    [allElements, building, buildingView, activeLevel],
  );
  const dark = useIsDark();
  const textureRepeat = usePreferences().textureRepeat;
  const appearance = useMemo(() => ({ dark, textureRepeat }), [dark, textureRepeat]);
  return useMemo(
    () => ({
      selected,
      mode,
      elements,
      revision,
      readOnly,
      ...appearance,
      building,
      activeLevel,
      buildingView,
      allElements,
    }),
    [
      selected,
      mode,
      elements,
      revision,
      readOnly,
      appearance,
      building,
      activeLevel,
      buildingView,
      allElements,
    ],
  );
}
export function useSceneActions(
  select: (id: string) => void,
  status: (message: string) => void,
): SceneActions {
  const dispatch = useEditorDispatch();
  return useMemo(
    () => ({
      select,
      status,
      commit: (revision, element): void => {
        dispatch(spatialGestureCommitted({ revision, element }));
      },
    }),
    [select, status, dispatch],
  );
}

function visibleInBuilding(
  e: import('@house/editor-state').Element,
  view: { building: boolean; buildingView: BuildingView; activeLevel: string },
): boolean {
  if (
    !view.building ||
    ['stacked', 'exterior', 'cutaway', 'roof', 'site', 'section'].includes(
      view.buildingView,
    )
  )
    return true;
  return (
    (e.levelId ?? 'G') === view.activeLevel || e.circulation?.to === view.activeLevel
  );
}
