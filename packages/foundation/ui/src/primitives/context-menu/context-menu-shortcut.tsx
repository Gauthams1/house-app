import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentProps<'span'>): ReactElement {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn('ml-auto pl-3 text-xs text-muted-foreground', className)}
      {...props}
    />
  );
}
export { ContextMenuShortcut };
