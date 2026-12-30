import type { ReactElement } from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';
import { cn } from '../../lib/cn';
import { menuRow } from '../surfaces';

function ContextMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: ContextMenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: 'default' | 'destructive';
}): ReactElement {
  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        menuRow,
        'not-data-disabled:data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-bad-wash',
        className,
      )}
      {...props}
    />
  );
}
export { ContextMenuItem };
