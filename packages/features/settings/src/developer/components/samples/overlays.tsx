import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  Button,
  ConfirmAction,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  RenameDialog,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@house/ui';
import { Hint } from '../../../layout/Section';
import type { Family, SampleProps } from '../family';
function Menus({ act, theme }: SampleProps): ReactElement {
  return (
    <div className="settings-line">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          Open menu
        </DropdownMenuTrigger>
        <DropdownMenuContent data-theme={theme}>
          <DropdownMenuItem onClick={act}>
            Open <DropdownMenuShortcut>⌘O</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={act}>Save a copy</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ContextMenu>
        <ContextMenuTrigger render={<Button variant="outline" />}>
          Right-click or Shift+F10
        </ContextMenuTrigger>
        <ContextMenuContent data-theme={theme}>
          <ContextMenuItem onClick={act}>Duplicate</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
function Popovers({ act, theme }: SampleProps): ReactElement {
  return (
    <Popover onOpenChange={act}>
      <PopoverTrigger render={<Button variant="outline" />}>About undo</PopoverTrigger>
      <PopoverContent data-theme={theme}>
        <PopoverTitle>Undo</PopoverTitle>
        <PopoverDescription>Up to 50 steps are kept.</PopoverDescription>
      </PopoverContent>
    </Popover>
  );
}
function Dialogs({ act, theme }: SampleProps): ReactElement {
  return (
    <>
      <div className="settings-line">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
          <DialogContent data-theme={theme}>
            <DialogTitle>New project</DialogTitle>
            <DialogDescription>Your current project is saved first.</DialogDescription>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <ConfirmAction
          destructive
          label="Delete example"
          message="This only counts an example action."
          accept={act}
        />
        <Rename act={act} />
      </div>
      <Hint>Questions and renaming follow the appearance of Home.</Hint>
    </>
  );
}
function Rename({ act }: Pick<SampleProps, 'act'>): ReactElement {
  const [shown, setShown] = useState(false);
  const [name, setName] = useState('Ground floor');
  return (
    <>
      <Button
        variant="outline"
        onClick={(): void => {
          setShown(true);
        }}
      >
        Rename {name}
      </Button>
      {shown && (
        <RenameDialog
          title="Rename floor"
          label="Floor name"
          name={name}
          maxLength={120}
          rename={(next): void => {
            setName(next);
            act();
          }}
          close={(): void => {
            setShown(false);
          }}
        />
      )}
    </>
  );
}
function Tooltips({ theme }: SampleProps): ReactElement {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>
        Hover or focus
      </TooltipTrigger>
      <TooltipContent data-theme={theme}>Fit view · F</TooltipContent>
    </Tooltip>
  );
}
export const overlays: Family[] = [
  { name: 'Menus', parts: 'DropdownMenu, ContextMenu', Sample: Menus },
  { name: 'Popovers', parts: 'Popover', Sample: Popovers },
  {
    name: 'Dialogs',
    parts: 'Dialog, AlertDialog, ConfirmationDialog, ConfirmAction, RenameDialog',
    Sample: Dialogs,
  },
  { name: 'Tooltips', parts: 'Tooltip', Sample: Tooltips },
];
