import { useSelector } from 'react-redux';
import type { RootState, Preferences } from '@house/editor-state';
export function usePreferences(): Preferences {
  return useSelector((state: RootState): Preferences => state.preferences);
}
export interface PlanParts {
  names: boolean;
  dimensions: boolean;
  grid: boolean;
}
/** What the plan shows beside the house. Names are the same choice as in Settings. */
export function usePlanParts(): PlanParts {
  return {
    names: usePreferences().showLabels,
    dimensions: useSelector((state: RootState): boolean => state.ui.showDimensions),
    grid: useSelector((state: RootState): boolean => state.ui.showGrid),
  };
}
