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
      className={cn(
        'ml-auto text-xs tracking-widest text-muted-foreground group-focus/context-menu-item:text-accent-foreground',
        className,
      )}
      {...props}
    />
  );
}
export { ContextMenuShortcut };
