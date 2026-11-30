import { useEffect } from 'react';
import type { RefObject } from 'react';
import { usePanelController } from '../state/PanelContext';
import { isOverlay, panelVisible } from '../layout/panel-metrics';
import { focusRail } from './focus';
export function usePanelEscape(ref: RefObject<HTMLElement | null>, width: number): void {
  const { layout, dispatch, focused, activeSide } = usePanelController();
  useEffect(() => {
    function escape(e: KeyboardEvent): void {
      if (
        e.key !== 'Escape' ||
        focused ||
        e.defaultPrevented ||
        document.querySelector(
          '[role=dialog][data-open],[role=alertdialog][data-open],[role=menu][data-open]',
        )
      )
        return;
      const side = (['left', 'right'] as const).find(
        (edge) =>
          panelVisible(layout, edge, width, activeSide) &&
          (width < 1180 || isOverlay(layout, edge, width)),
      );
      if (side && layout[side]) {
        dispatch({ type: 'hide', side });
        focusRail(layout[side]);
      }
    }
    const element = ref.current;
    element?.addEventListener('keydown', escape);
    return (): void => {
      element?.removeEventListener('keydown', escape);
    };
  }, [ref, width, layout, dispatch, focused, activeSide]);
}
