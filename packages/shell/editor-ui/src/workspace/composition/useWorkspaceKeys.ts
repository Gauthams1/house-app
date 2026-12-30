import { useEffect } from 'react';
import {
  changeAppSession,
  useDocumentShortcuts,
  usePreferences,
  useShortcuts,
} from '@house/editor-react';
import type { AppSession } from '@house/editor-react';
import { panelShown, usePanelController } from '@house/panel-system';
import { useShell } from '@house/workspace-shell';
import { useEscape } from './useEscape';
/** The keys of the workspace that do not belong to one drawing. */
export function useWorkspaceKeys(active: boolean, view: AppSession['view']): void {
  const { assetKey } = usePreferences();
  const { layout, focused, narrow, dispatch } = usePanelController();
  const { showGestures } = useShell();
  const show = (next: AppSession['view']) => (): void => {
    changeAppSession({ view: next });
  };
  useDocumentShortcuts(active);
  useEscape(active);
  useShortcuts(active, {
    p: show('plan'),
    // In 3D the digits choose one of the eight views.
    3: view === 'plan' ? show('3d') : undefined,
    '?': showGestures,
    [`⌘${assetKey}`]: (): void => {
      const shown = !focused && panelShown(layout, 'assets', narrow);
      dispatch({ type: shown ? 'leave' : 'open', id: 'assets' });
    },
  });
}
/** Whatever becomes selected shows its values, unless someone goes through the issues. */
export function useFollowSelection(selected: string): void {
  const { dispatch } = usePanelController();
  useEffect(() => {
    if (selected) dispatch({ type: 'follow', id: 'properties', unless: 'issues' });
  }, [selected, dispatch]);
}
