import type { ReactElement } from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props): ReactElement {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}
export { DropdownMenu };
