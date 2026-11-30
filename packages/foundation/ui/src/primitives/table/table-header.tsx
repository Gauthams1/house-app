import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function TableHeader({
  className,
  ...props
}: React.ComponentProps<'thead'>): ReactElement {
  return (
    <thead
      data-slot="table-header"
      className={cn('[&_tr]:border-b', className)}
      {...props}
    />
  );
}
export { TableHeader };
