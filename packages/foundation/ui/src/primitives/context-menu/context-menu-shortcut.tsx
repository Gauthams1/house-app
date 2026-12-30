import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentProps<'kbd'>): ReactElement {
  return (
    <kbd
      data-slot="context-menu-shortcut"
      className={cn('ml-auto', className)}
      {...props}
    />
  );
}
export { ContextMenuShortcut };
