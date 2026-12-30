import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Icon,
} from '@house/ui';
import type { ReactElement } from 'react';
import type { ProjectMenuState } from './useProjectMenu';
interface Props {
  name: string;
  menu: ProjectMenuState['menu'];
  remove: () => void;
}
export function ProjectMenu({ name, menu, remove }: Props): ReactElement {
  return (
    <DropdownMenu open={menu.open} onOpenChange={menu.change}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="home-more"
            aria-label={`Project actions for ${name}`}
          />
        }
      >
        <Icon name="more" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem variant="destructive" onClick={remove}>
          <Icon name="delete" />
          Move to Trash
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
