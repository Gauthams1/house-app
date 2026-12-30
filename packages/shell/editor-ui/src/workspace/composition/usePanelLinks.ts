import { changeAppSession, pickUp, usePreferences } from '@house/editor-react';
import { usePanelController } from '@house/panel-system';
export interface PanelLinks {
  /** Puts a room in the hand and opens Build beside the plan. */
  addRoom: () => void;
  open: (panel: 'build' | 'assets') => void;
  /** Goes to the issues of the selected element, or to all of them. */
  openIssues: () => void;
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
    openIssues: (): void => {
      dispatch({ type: 'open', id: 'issues' });
      focusIssues();
    },
  };
}
/**
 * Takes the focus along when another panel opens Issues: to the issues of the selected
 * element, otherwise to the heading.
 */
function focusIssues(): void {
  requestAnimationFrame((): void => {
    const panel = document.querySelector('.issues');
    const target = panel?.querySelector<HTMLElement>('[aria-current]');
    (target ?? panel?.querySelector<HTMLElement>('h3'))?.focus();
  });
}
