import { useMemo, useState, useSyncExternalStore } from 'react';
import type { PanelDefinition } from '../contracts/panels';
import { isNarrow, widestTray } from '../layout/tray-metrics';
import { useWindow } from '../layout/useWindow';
import { LayoutStore } from './LayoutStore';
import type { PanelController } from './PanelContext';
export function usePanelLayout(panels: PanelDefinition[]): PanelController {
  const [store] = useState(
    () => new LayoutStore(panels, () => isNarrow(window.innerWidth)),
  );
  const state = useSyncExternalStore(store.subscribe, store.get);
  const narrow = useWindow(isNarrow);
  const widest = useWindow(widestTray);
  const [left, setLeft] = useState<HTMLElement | null>(null);
  const [right, setRight] = useState<HTMLElement | null>(null);
  return useMemo(
    () => ({
      ...state,
      dispatch: store.dispatch,
      toggleFocus: store.toggleFocus,
      narrow,
      widest,
      bodies: { left, right },
      setBody: { left: setLeft, right: setRight },
    }),
    [state, store, narrow, widest, left, right],
  );
}
