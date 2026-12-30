import type { ReactElement, ReactNode, RefObject } from 'react';
import { cn } from '../lib/cn';
import { Dialog, DialogContent, DialogTitle } from '../primitives/dialog';
import { IconButton } from '../controls/IconButton';
interface Props {
  initialFocus?: RefObject<HTMLElement | null>;
  className?: string;
  title: string;
  children: ReactNode;
  close: () => void;
}
export function ConfirmationDialog({
  title,
  children,
  close,
  initialFocus,
  className,
}: Props): ReactElement {
  return (
    <Dialog
      open
      onOpenChange={(open): void => {
        if (!open) close();
      }}
    >
      <DialogContent
        initialFocus={initialFocus}
        className={cn('project-dialog', className)}
        showCloseButton={false}
      >
        <header>
          <DialogTitle>{title}</DialogTitle>
          <IconButton icon="close" label="Close dialog" onClick={close} />
        </header>
        <div className="dialog-body">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
