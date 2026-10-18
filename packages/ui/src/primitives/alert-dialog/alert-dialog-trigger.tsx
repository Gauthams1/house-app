import type { ReactElement } from 'react';
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';

function AlertDialogTrigger({
  ...props
}: AlertDialogPrimitive.Trigger.Props): ReactElement {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}
export { AlertDialogTrigger };
