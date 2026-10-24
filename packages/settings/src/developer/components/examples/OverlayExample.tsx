import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  Button,
  ConfirmationDialog,
  ConfirmAction,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
  StatusMessage,
} from '@house/ui';
export function OverlayExample({
  id,
  disabled,
}: {
  id: string;
  disabled: boolean;
}): ReactElement {
  const [count, setCount] = useState(0);
  const accept = (): void => {
    setCount(count + 1);
  };
  return (
    <div>
      {id === 'confirmation' ? (
        <HouseDialogExample disabled={disabled} />
      ) : id === 'dialog' ? (
        <DialogExample disabled={disabled} />
      ) : id === 'alert' ? (
        <AlertExample disabled={disabled} accept={accept} />
      ) : (
        <ConfirmAction
          label="Confirm example action"
          message="This increments only the example counter."
          disabled={disabled}
          accept={accept}
        />
      )}
      <StatusMessage>{count} confirmed example actions</StatusMessage>
    </div>
  );
}
function HouseDialogExample({ disabled }: { disabled: boolean }): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        disabled={disabled}
        onClick={(): void => {
          setOpen(true);
        }}
      >
        Open House dialog
      </Button>
      {open && (
        <ConfirmationDialog
          title="Example House dialog"
          close={(): void => {
            setOpen(false);
          }}
        >
          <p>Review a change without editing your project.</p>
        </ConfirmationDialog>
      )}
    </>
  );
}
function DialogExample({ disabled }: { disabled: boolean }): ReactElement {
  return (
    <Dialog>
      <DialogTrigger render={<Button disabled={disabled} />}>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle>Example dialog</DialogTitle>
        <DialogDescription>
          Focus stays inside until you close this dialog.
        </DialogDescription>
        <DialogClose render={<Button />}>Done</DialogClose>
      </DialogContent>
    </Dialog>
  );
}
function AlertExample({
  disabled,
  accept,
}: {
  disabled: boolean;
  accept: () => void;
}): ReactElement {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button disabled={disabled} />}>
        Open alert dialog
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Confirm example?</AlertDialogTitle>
        <AlertDialogDescription>
          This changes only the example counter.
        </AlertDialogDescription>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction onClick={accept}>Confirm</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  );
}
