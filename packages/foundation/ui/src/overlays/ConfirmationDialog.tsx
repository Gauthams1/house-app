import { useRef } from 'react';
import type { ReactElement, ReactNode, RefObject } from 'react';
import { cn } from '../lib/cn';
import { Dialog, DialogContent, DialogTitle } from '../primitives/dialog';
import { IconButton } from '../controls/IconButton';
interface Props {
  /** Where the keyboard starts. Without it at the dialog itself, so that Escape closes it at once. */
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
  const sheet = useRef<HTMLDivElement>(null);
  return (
    <Dialog
      open
      onOpenChange={(open): void => {
        if (!open) close();
      }}
    >
      <DialogContent
        ref={sheet}
        initialFocus={initialFocus ?? sheet}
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
