import { createContext, useContext } from 'react';
import type { PanelAction, PanelSide } from '../contracts/panels';
import type { LayoutState } from './LayoutStore';
export interface PanelController extends LayoutState {
  dispatch: (action: PanelAction) => void;
  toggleFocus: () => void;
  /** Both trays are rails and at most one is open. */
  narrow: boolean;
  /** The widest a tray may be in this window. */
  widest: number;
  /** The elements that hold the panels of each tray. */
  bodies: Record<PanelSide, HTMLElement | null>;
  setBody: Record<PanelSide, (element: HTMLElement | null) => void>;
}
export const PanelContext = createContext<PanelController | null>(null);
export function usePanelController(): PanelController {
  const context = useContext(PanelContext);
  if (!context) throw new Error('Panel requires workspace composition');
  return context;
}
