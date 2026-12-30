import type { ReactElement } from 'react';
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { cn } from '../../lib/cn';
import { Icon } from '@house/ui-icons';

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props): ReactElement {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer relative flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-sm border-[1.5px] border-input bg-field after:absolute after:-inset-x-3 after:-inset-y-2 aria-invalid:border-destructive data-checked:border-ink data-checked:bg-ink data-checked:text-tray data-disabled:cursor-default data-disabled:opacity-45',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current"
      >
        <Icon name="check" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
export { Checkbox };
