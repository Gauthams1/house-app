import type { ReactElement } from 'react';
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import { cn } from '../../lib/cn';

function AlertDialogOverlay({
  className,
  ...props
}: AlertDialogPrimitive.Backdrop.Props): ReactElement {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      className={cn('fixed inset-0 isolate z-50 bg-veil', className)}
      {...props}
    />
  );
}
export { AlertDialogOverlay };
