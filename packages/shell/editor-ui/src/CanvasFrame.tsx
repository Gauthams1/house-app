import type { ReactElement, ReactNode } from 'react';
import type { Element } from '@house/editor-state';
import { ContextMenu, ContextMenuTrigger } from '@house/ui';
import { ContextActions } from './ContextActions';
interface Props {
  title: string;
  /** What the menu is about. */
  element: Element | undefined;
  turn: (e: Element) => void;
  children: ReactNode;
}
export function CanvasFrame({ title, element, turn, children }: Props): ReactElement {
  return (
    <ContextMenu>
      <ContextMenuTrigger render={<section className="canvas" aria-label={title} />}>
        {children}
      </ContextMenuTrigger>
      {element && <ContextActions element={element} turn={turn} />}
    </ContextMenu>
  );
}
