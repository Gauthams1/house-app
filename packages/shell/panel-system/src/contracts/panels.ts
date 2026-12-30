import type { ReactNode } from 'react';
import type { IconName } from '@house/ui';
export type PanelSide = 'left' | 'right';
export interface PanelDefinition {
  id: string;
  title: string;
  icon: IconName;
  /** The tray that holds the panel until a person moves it. */
  side: PanelSide;
  /** A number beside the name, such as the open issues. */
  count?: number;
}
export interface PanelRegistration extends PanelDefinition {
  content: ReactNode;
}
/** Beside the drawing, over it, or put away. */
export type TrayMode = 'dock' | 'float' | 'hidden';
export interface TrayState {
  tabs: string[];
  active: string;
  width: number;
  mode: TrayMode;
}
export interface TrayLayout {
  version: 2;
  left: TrayState;
  right: TrayState;
  /** The one tray that is open while the window is narrow. */
  open: PanelSide | null;
}
export type LayoutAction =
  /** Shows a panel, whatever hides it now. */
  | { type: 'open'; id: string }
  /** Shows a panel; in a narrow window, closes it when it is already on screen. */
  | { type: 'toggle'; id: string }
  /** Brings a panel to the front of its tray, unless one is there that has to stay. It opens no tray that was put away. */
  | { type: 'follow'; id: string; unless?: string }
  /** Goes back from a panel to the others. */
  | { type: 'leave'; id: string }
  | { type: 'show' | 'hide' | 'float' | 'dock'; side: PanelSide }
  | { type: 'move'; id: string; side: PanelSide }
  | { type: 'resize'; side: PanelSide; width: number };
export type PanelAction = LayoutAction | { type: 'reset' };
