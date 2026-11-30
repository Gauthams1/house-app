import type { ReactElement } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';

function DialogClose({ ...props }: DialogPrimitive.Close.Props): ReactElement {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}
export { DialogClose };
