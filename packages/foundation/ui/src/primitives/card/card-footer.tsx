import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function CardFooter({ className, ...props }: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        'flex items-center border-t border-border p-(--card-spacing)',
        className,
      )}
      {...props}
    />
  );
}
export { CardFooter };
