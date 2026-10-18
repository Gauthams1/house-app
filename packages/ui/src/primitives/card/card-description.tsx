import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function CardDescription({
  className,
  ...props
}: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="card-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}
export { CardDescription };
