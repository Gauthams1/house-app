import { ContextMenu, ContextMenuTrigger } from '@house/ui';
import type { ReactElement, ReactNode } from 'react';
interface Props {
  grid: boolean;
  title: string;
  open: boolean;
  change: (open: boolean) => void;
  children: ReactNode;
}
export function CanvasFrame({
  grid,
  title,
  open,
  change,
  children,
}: Props): ReactElement {
  return (
    <ContextMenu open={open} onOpenChange={change}>
      <ContextMenuTrigger
        render={<section className="canvas" data-grid={grid} aria-label={title} />}
      >
        {children}
      </ContextMenuTrigger>
    </ContextMenu>
  );
}
