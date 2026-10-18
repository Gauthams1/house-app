import type { ReactElement } from 'react';
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';

function AlertDialogPortal({
  ...props
}: AlertDialogPrimitive.Portal.Props): ReactElement {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />;
}
export { AlertDialogPortal };
