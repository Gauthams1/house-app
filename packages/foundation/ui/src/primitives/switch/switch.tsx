import type { ReactElement } from 'react';
import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import { cn } from '../../lib/cn';

function Switch({
  className,
  size = 'default',
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: 'sm' | 'default';
}): ReactElement {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        'peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-sm border-[1.5px] border-input bg-field px-0.5 transition-[background-color,border-color] duration-100 after:absolute after:-inset-x-3 after:-inset-y-2 aria-invalid:border-destructive data-checked:border-ink data-checked:bg-ink data-disabled:cursor-default data-disabled:opacity-45 data-[size=default]:h-[18px] data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-[1px] bg-ink transition-transform duration-100 group-data-[size=default]/switch:h-[11px] group-data-[size=default]/switch:w-3 group-data-[size=sm]/switch:h-[7px] group-data-[size=sm]/switch:w-2 data-checked:bg-tray group-data-[size=default]/switch:data-checked:translate-x-[13px] group-data-[size=sm]/switch:data-checked:translate-x-[9px]"
      />
    </SwitchPrimitive.Root>
  );
}
export { Switch };
