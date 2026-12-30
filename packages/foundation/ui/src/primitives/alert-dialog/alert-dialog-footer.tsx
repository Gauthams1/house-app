import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { dialogFooter } from '../surfaces';

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(dialogFooter, className)}
      {...props}
    />
  );
}
export { AlertDialogFooter };
