import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function CardHeader({ className, ...props }: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="card-header"
      className={cn(
        'grid auto-rows-min items-start gap-1 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto]',
        className,
      )}
      {...props}
    />
  );
}
export { CardHeader };
