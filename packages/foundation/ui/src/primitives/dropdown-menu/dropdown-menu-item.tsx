import type { ReactElement } from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { cn } from '../../lib/cn';
import { menuRow } from '../surfaces';

function DropdownMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: 'default' | 'destructive';
}): ReactElement {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        menuRow,
        'not-data-disabled:data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-bad-wash',
        className,
      )}
      {...props}
    />
  );
}
export { DropdownMenuItem };
