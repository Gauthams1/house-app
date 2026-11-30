import { Tooltip, TooltipTrigger, TooltipContent } from '../primitives/tooltip';
import type { ButtonHTMLAttributes, ReactElement } from 'react';
import { Button } from '../primitives/button';
import { Icon } from '@house/ui-icons';
import type { IconName } from '@house/ui-icons';
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
}
export function IconButton({ icon, label, ...props }: Props): ReactElement {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            type="button"
            title={label}
            aria-label={label}
            {...props}
          >
            <Icon name={icon} />
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
