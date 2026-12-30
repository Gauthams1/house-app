import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Icon,
} from '@house/ui';
import type { ReactElement, RefObject } from 'react';
import type { ProjectMenuState } from './useProjectMenu';
interface Props {
  name: string;
  menu: ProjectMenuState['menu'];
  /** The menu opens below this and leaves it readable. Without it: below its button. */
  below?: RefObject<HTMLElement | null>;
  remove: () => void;
}
export function ProjectMenu({ name, menu, below, remove }: Props): ReactElement {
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
      <DropdownMenuContent align="end" anchor={below}>
        <DropdownMenuItem variant="destructive" onClick={remove}>
          <Icon name="delete" />
          Move to Trash
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
