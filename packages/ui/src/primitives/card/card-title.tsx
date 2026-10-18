import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function CardTitle({ className, ...props }: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="card-title"
      className={cn(
        'cn-font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm',
        className,
      )}
      {...props}
    />
  );
}
export { CardTitle };
