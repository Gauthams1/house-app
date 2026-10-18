import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function PopoverHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="popover-header"
      className={cn('flex flex-col gap-0.5 text-sm', className)}
      {...props}
    />
  );
}
export { PopoverHeader };
