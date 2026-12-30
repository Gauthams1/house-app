import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function Label({
  className,
  children,
  ...props
}: React.ComponentProps<'label'>): ReactElement {
  return (
    <label
      data-slot="label"
      className={cn(
        'flex items-center gap-2 text-sm select-none group-data-[disabled=true]:text-muted-foreground peer-disabled:text-muted-foreground',
        className,
      )}
      {...props}
    >
      {children}
    </label>
  );
}
export { Label };
