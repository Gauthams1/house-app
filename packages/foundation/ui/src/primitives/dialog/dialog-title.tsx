import type { ReactElement } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from '../../lib/cn';
import { dialogTitle } from '../surfaces';

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props): ReactElement {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(dialogTitle, className)}
      {...props}
    />
  );
}
export { DialogTitle };
