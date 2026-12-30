import type { ReactElement } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from '../../lib/cn';

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props): ReactElement {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        'm-0 max-w-[62ch] text-sm text-foreground *:[a]:underline *:[a]:underline-offset-3',
        className,
      )}
      {...props}
    />
  );
}
export { DialogDescription };
