import type { ReactElement } from 'react';
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';

function AlertDialog({ ...props }: AlertDialogPrimitive.Root.Props): ReactElement {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}
export { AlertDialog };
