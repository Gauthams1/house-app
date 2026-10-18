import type { ReactElement, ReactNode, RefObject } from 'react';
import { Dialog, DialogContent, DialogTitle } from '../primitives/dialog';
import { Button } from '../primitives/button';
interface Props {
  initialFocus?: RefObject<HTMLElement | null>;
  title: string;
  children: ReactNode;
  close: () => void;
}
export function ConfirmationDialog({
  title,
  children,
  close,
  initialFocus,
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
        className="project-dialog"
        showCloseButton={false}
      >
        <header>
          <DialogTitle>{title}</DialogTitle>
          <Button variant="ghost" onClick={close} aria-label="Close dialog">
            Close
          </Button>
        </header>
        <div className="dialog-body">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
