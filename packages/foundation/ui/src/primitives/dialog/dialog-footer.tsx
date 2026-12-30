import type { ReactElement } from 'react';
import * as React from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from '../../lib/cn';
import { Button } from '../button';
import { dialogFooter } from '../surfaces';

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  showCloseButton?: boolean;
}): ReactElement {
  return (
    <div data-slot="dialog-footer" className={cn(dialogFooter, className)} {...props}>
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  );
}
export { DialogFooter };
