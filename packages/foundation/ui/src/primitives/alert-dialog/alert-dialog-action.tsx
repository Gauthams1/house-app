import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { Button } from '../button';

function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>): ReactElement {
  return <Button data-slot="alert-dialog-action" className={cn(className)} {...props} />;
}
export { AlertDialogAction };
