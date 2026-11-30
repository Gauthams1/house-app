import { useSelector } from 'react-redux';
import type { RootState, Preferences } from '@house/editor-state';
export function usePreferences(): Preferences {
  return useSelector((state: RootState): Preferences => state.preferences);
}
