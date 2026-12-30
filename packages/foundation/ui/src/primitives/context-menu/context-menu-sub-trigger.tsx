import type { ReactElement } from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';
import { cn } from '../../lib/cn';
import { Icon } from '@house/ui-icons';
import { menuRow } from '../surfaces';

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ContextMenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}): ReactElement {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      className={cn(menuRow, className)}
      {...props}
    >
      {children}
      <Icon name="chevron-right" className="ml-auto" />
    </ContextMenuPrimitive.SubmenuTrigger>
  );
}
export { ContextMenuSubTrigger };
