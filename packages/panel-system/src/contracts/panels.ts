import type { ReactNode } from 'react';
import type { IconName } from '@house/ui';
export type PanelSide = 'left' | 'right';
export interface PanelDefinition {
  id: string;
  title: string;
  icon: IconName;
  side: PanelSide;
  initiallyOpen?: boolean;
}
export interface PanelRegistration extends PanelDefinition {
  content: ReactNode;
}
export interface PanelLayout {
  version: 1;
  left: string | null;
  right: string | null;
  widths: Record<PanelSide, number>;
  pinned: Record<PanelSide, boolean>;
  placement: Record<string, PanelSide>;
}
export type PanelAction =
  | { type: 'toggle' | 'open'; id: string }
  | { type: 'hide' | 'pin'; side: PanelSide }
  | { type: 'move'; id: string; side: PanelSide }
  | { type: 'resize'; side: PanelSide; width: number }
  | { type: 'reset'; layout: PanelLayout };
