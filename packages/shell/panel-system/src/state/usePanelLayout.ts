import { useMemo, useState, useSyncExternalStore } from 'react';
import type { PanelDefinition } from '../contracts/panels';
import { isNarrow, widestTray } from '../layout/tray-metrics';
import { useWindow } from '../layout/useWindow';
import { LayoutStore } from './LayoutStore';
import { withGuest } from './tray-layout';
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
  const [guest, setGuest] = useState<HTMLElement | null>(null);
  return useMemo(
    () => ({
      ...state,
      layout: state.guest ? withGuest(state.layout, narrow) : state.layout,
      dispatch: store.dispatch,
      toggleFocus: store.toggleFocus,
      setGuest: store.setGuest,
      narrow,
      widest,
      bodies: { left, right, guest },
      setBody: { left: setLeft, right: setRight, guest: setGuest },
    }),
    [state, store, narrow, widest, left, right, guest],
  );
}
