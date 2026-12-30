import type { ReactElement } from 'react';
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import { cn } from '../../lib/cn';
import { AlertDialogPortal } from './alert-dialog-portal';
import { AlertDialogOverlay } from './alert-dialog-overlay';
import { dialogSheet } from '../surfaces';

function AlertDialogContent({
  className,
  size = 'default',
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  size?: 'default' | 'sm';
}): ReactElement {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        data-size={size}
        className={cn(
          'group/alert-dialog-content data-[size=sm]:max-w-xs',
          dialogSheet,
          className,
        )}
        {...props}
      />
    </AlertDialogPortal>
  );
}
export { AlertDialogContent };
