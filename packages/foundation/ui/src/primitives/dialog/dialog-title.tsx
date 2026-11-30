import type { ReactElement } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from '../../lib/cn';

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props): ReactElement {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn('cn-font-heading text-base leading-none font-medium', className)}
      {...props}
    />
  );
}
export { DialogTitle };
