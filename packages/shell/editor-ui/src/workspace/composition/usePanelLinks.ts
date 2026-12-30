import { changeAppSession, pickUp, usePreferences } from '@house/editor-react';
import { usePanelController } from '@house/panel-system';
export interface PanelLinks {
  /** Puts a room in the hand and opens Build beside the plan. */
  addRoom: () => void;
  open: (panel: 'build' | 'assets' | 'issues' | 'properties') => void;
}
/** Ways from one panel to another. */
export function usePanelLinks(): PanelLinks {
  const { dispatch } = usePanelController();
  const { defaultWidth, defaultDepth } = usePreferences();
  return {
    addRoom: (): void => {
      changeAppSession({ view: 'plan' });
      pickUp({ tool: 'room', width: defaultWidth, depth: defaultDepth });
      dispatch({ type: 'open', id: 'build' });
    },
    open: (panel): void => {
      dispatch({ type: 'open', id: panel });
    },
  };
}
