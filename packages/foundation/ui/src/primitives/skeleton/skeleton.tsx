import type { ReactElement } from 'react';
import { cn } from '../../lib/cn';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="skeleton"
      className={cn('animate-pulse rounded-sm bg-muted', className)}
      {...props}
    />
  );
}
export { Skeleton };
