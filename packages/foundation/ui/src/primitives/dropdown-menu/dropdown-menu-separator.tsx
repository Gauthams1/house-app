import type { ReactElement } from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { cn } from '../../lib/cn';

function DropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props): ReactElement {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn('my-[5px] h-px bg-border', className)}
      {...props}
    />
  );
}
export { DropdownMenuSeparator };
