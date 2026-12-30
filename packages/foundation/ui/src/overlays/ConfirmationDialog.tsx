import type { ReactElement, ReactNode, RefObject } from 'react';
import { Dialog, DialogContent, DialogTitle } from '../primitives/dialog';
import { IconButton } from '../controls/IconButton';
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
          <IconButton icon="close" label="Close dialog" onClick={close} />
        </header>
        <div className="dialog-body">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
