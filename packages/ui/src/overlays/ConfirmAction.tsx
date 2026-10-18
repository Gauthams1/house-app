import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '../primitives/alert-dialog';
import { Button } from '../primitives/button';
interface Props {
  label: string;
  message: string;
  accept: () => void;
  disabled?: boolean;
}
export function ConfirmAction({ label, message, accept, disabled }: Props): ReactElement {
  const [open, setOpen] = useState(false);
  function confirm(): void {
    setOpen(false);
    accept();
  }
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" disabled={disabled} />}>
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>{label}</AlertDialogTitle>
        <AlertDialogDescription>{message}</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirm}>
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
