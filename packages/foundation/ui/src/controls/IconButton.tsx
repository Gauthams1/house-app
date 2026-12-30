import { Tooltip, TooltipTrigger, TooltipContent } from '../primitives/tooltip';
import type { ButtonHTMLAttributes, ReactElement } from 'react';
import { Button } from '../primitives/button';
import { Icon } from '@house/ui-icons';
import type { IconName } from '@house/ui-icons';
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  /** For a button that goes off by its own click: the focus stays where it is. */
  focusableWhenDisabled?: boolean;
}
/** A button that is only an icon. Its tip shows the title, or else its name. */
export function IconButton({
  icon,
  label,
  title = label,
  ...props
}: Props): ReactElement {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant="ghost" size="icon" type="button" aria-label={label} {...props}>
            <Icon name={icon} />
          </Button>
        }
      />
      <TooltipContent>{title}</TooltipContent>
    </Tooltip>
  );
}
