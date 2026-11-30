import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverTitle,
  PopoverDescription,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  StatusMessage,
} from '@house/ui';
interface Props {
  id: string;
  disabled: boolean;
}
export function ContextExample(props: Props): ReactElement {
  const [message, setMessage] = useState('Choose an example action.');
  return (
    <div>
      {['context', 'dropdown'].includes(props.id) ? (
        <MenuExample {...props} choose={setMessage} />
      ) : (
        <HintExample {...props} />
      )}
      <StatusMessage>{message}</StatusMessage>
    </div>
  );
}
function MenuExample({
  id,
  disabled,
  choose,
}: Props & { choose: (message: string) => void }): ReactElement {
  if (id === 'context')
    return (
      <ContextMenu>
        <ContextMenuTrigger render={<Button disabled={disabled} />}>
          Right-click or Shift+F10
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem
            onClick={(): void => {
              choose('Inspect selected.');
            }}
          >
            Inspect
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button disabled={disabled} />}>
        Example actions
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          onClick={(): void => {
            choose('Duplicate selected.');
          }}
        >
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={(): void => {
            choose('Rename selected.');
          }}
        >
          Rename
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
function HintExample({ id, disabled }: Props): ReactElement {
  if (id === 'popover')
    return (
      <Popover>
        <PopoverTrigger render={<Button disabled={disabled} />}>
          About this floor
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Ground floor</PopoverTitle>
          <PopoverDescription>
            Elevation 0.00 m. This is sample information.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    );
  return (
    <Tooltip>
      <TooltipTrigger render={<Button disabled={disabled} />}>
        Hover or focus
      </TooltipTrigger>
      <TooltipContent>Fit the selected floor in view</TooltipContent>
    </Tooltip>
  );
}
