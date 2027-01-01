import { createContext, useContext } from 'react';
import type { PanelAction, PanelSide } from '../contracts/panels';
import type { LayoutState } from './LayoutStore';
/** `layout` says what is on screen: with a guest the right tray is open without a panel. */
export interface PanelController extends LayoutState {
  dispatch: (action: PanelAction) => void;
  toggleFocus: () => void;
  setGuest: (name: string) => void;
  /** Both trays are rails and at most one is open. */
  narrow: boolean;
  /** The widest a tray may be in this window. */
  widest: number;
  /** The elements that hold the panels of each tray, and a guest. */
  bodies: Record<PanelSide | 'guest', HTMLElement | null>;
  setBody: Record<PanelSide | 'guest', (element: HTMLElement | null) => void>;
}
export const PanelContext = createContext<PanelController | null>(null);
export function usePanelController(): PanelController {
  const context = useContext(PanelContext);
  if (!context) throw new Error('Panel requires workspace composition');
  return context;
}
