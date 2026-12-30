import { useSelector } from 'react-redux';
import type { RootState, Preferences } from '@house/editor-state';
export function usePreferences(): Preferences {
  return useSelector((state: RootState): Preferences => state.preferences);
}
/** Whether names and dimensions are written on the plan. Exports have their own setting. */
export function usePlanText(): RootState['ui']['planText'] {
  return useSelector((state: RootState) => state.ui.planText);
}
