import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { DropdownMenuContent } from './dropdown-menu-content';
import { menuSheet } from '../surfaces';

function DropdownMenuSubContent({
  align = 'start',
  alignOffset = -3,
  side = 'right',
  sideOffset = 0,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>): ReactElement {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn(menuSheet, className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}
export { DropdownMenuSubContent };
