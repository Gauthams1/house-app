import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function TableFooter({
  className,
  ...props
}: React.ComponentProps<'tfoot'>): ReactElement {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        'border-t border-border font-medium [&>tr]:last:border-b-0',
        className,
      )}
      {...props}
    />
  );
}
export { TableFooter };
