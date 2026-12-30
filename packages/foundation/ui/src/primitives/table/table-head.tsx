import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function TableHead({ className, ...props }: React.ComponentProps<'th'>): ReactElement {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'h-8 px-2 text-left align-middle text-xs font-medium whitespace-nowrap text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}
export { TableHead };
