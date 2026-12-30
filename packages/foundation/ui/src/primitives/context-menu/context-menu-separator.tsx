import type { ReactElement } from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';
import { cn } from '../../lib/cn';

function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuPrimitive.Separator.Props): ReactElement {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn('my-[5px] h-px bg-border', className)}
      {...props}
    />
  );
}
export { ContextMenuSeparator };
