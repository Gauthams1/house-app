import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function AlertDialogMedia({
  className,
  ...props
}: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        'inline-flex size-10 items-center justify-center rounded-sm bg-muted',
        className,
      )}
      {...props}
    />
  );
}
export { AlertDialogMedia };
