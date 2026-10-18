import { useSyncExternalStore } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@house/editor-state';
function subscribe(change: () => void): () => void {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', change);
  return (): void => {
    media.removeEventListener('change', change);
  };
}
function snapshot(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}
export function useIsDark(): boolean {
  const theme = useSelector((s: RootState): string => s.ui.theme);
  const system = useSyncExternalStore(subscribe, snapshot, (): boolean => false);
  return theme === 'dark' || (theme === 'system' && system);
}
