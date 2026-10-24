import {
  Button,
  Icon,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@house/ui';
import type { ReactElement } from 'react';
export function ProjectMenu({
  name,
  remove,
}: {
  name: string;
  remove: () => void;
}): ReactElement {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Project actions for ${name}`}
          />
        }
      >
        <Icon name="more" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          variant="destructive"
          aria-label={`Delete project ${name}`}
          onClick={remove}
        >
          Move to Trash
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
