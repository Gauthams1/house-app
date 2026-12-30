import { useMemo } from 'react';
import { useIsDark, usePreferences, useWorkspace } from '@house/editor-react';
import type { BuildingView, SpatialViewState } from '@house/scene';
interface Choice extends Pick<SpatialViewState, 'selected' | 'mode'> {
  buildingView: BuildingView;
}
/** What the scene has to show. It keeps its identity until something in it changes. */
export function useThreeState(choice: Choice): SpatialViewState {
  const { selected, mode, buildingView } = choice;
  const { elements, revision, readOnly, building, activeLevel } = useWorkspace();
  const dark = useIsDark();
  const { textureRepeat } = usePreferences();
  const project = useMemo(
    () => ({ elements, revision, readOnly, building, activeLevel }),
    [elements, revision, readOnly, building, activeLevel],
  );
  return useMemo(
    () => ({ ...project, selected, mode, buildingView, dark, textureRepeat }),
    [project, selected, mode, buildingView, dark, textureRepeat],
  );
}
