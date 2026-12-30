import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function TableRow({ className, ...props }: React.ComponentProps<'tr'>): ReactElement {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'border-b border-border hover:bg-muted data-[state=selected]:bg-foam-wash',
        className,
      )}
      {...props}
    />
  );
}
export { TableRow };
