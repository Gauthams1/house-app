import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function DialogHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  );
}
export { DialogHeader };
