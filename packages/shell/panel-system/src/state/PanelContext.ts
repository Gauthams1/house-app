import { createContext, useContext } from 'react';
import type { Dispatch } from 'react';
import type { PanelAction, PanelLayout, PanelSide } from '../contracts/panels';
export interface PanelController {
  layout: PanelLayout;
  dispatch: Dispatch<PanelAction>;
  focused: boolean;
  activeSide: PanelSide | null;
  toggleFocus: () => void;
  message: string;
}
export const PanelContext = createContext<PanelController | null>(null);
export function usePanelController(): PanelController {
  const context = useContext(PanelContext);
  if (!context) throw new Error('Panel requires workspace composition');
  return context;
}
