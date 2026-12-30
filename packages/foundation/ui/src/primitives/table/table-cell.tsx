import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function TableCell({ className, ...props }: React.ComponentProps<'td'>): ReactElement {
  return (
    <td
      data-slot="table-cell"
      className={cn('px-2 py-[7px] text-left align-middle tabular-nums', className)}
      {...props}
    />
  );
}
export { TableCell };
