import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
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
  /** Names the action on the button that asks, in the title and on the button that does it. */
  label: string;
  message: string;
  accept: () => void;
  disabled?: boolean;
  /** It deletes or resets something, so its buttons are red. */
  destructive?: boolean;
  /** Shorter name for the button that does it. */
  confirm?: string;
  /** A choice to make first. */
  children?: ReactNode;
}
export function ConfirmAction({
  label,
  message,
  accept,
  disabled,
  destructive = false,
  confirm = label,
  children,
}: Props): ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button variant={destructive ? 'destructive' : 'outline'} disabled={disabled} />
        }
      >
        {label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>{label}</AlertDialogTitle>
        <AlertDialogDescription>{message}</AlertDialogDescription>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? 'destructive' : 'default'}
            onClick={(): void => {
              setOpen(false);
              accept();
            }}
          >
            {confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
