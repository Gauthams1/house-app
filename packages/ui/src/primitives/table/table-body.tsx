import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>): ReactElement {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
}
export { TableBody };
