import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function Table({ className, ...props }: React.ComponentProps<'table'>): ReactElement {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table
        data-slot="table"
        className={cn('w-full caption-bottom border-collapse text-sm', className)}
        {...props}
      />
    </div>
  );
}
export { Table };
