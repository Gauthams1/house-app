import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function CardFooter({ className, ...props }: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)',
        className,
      )}
      {...props}
    />
  );
}
export { CardFooter };
