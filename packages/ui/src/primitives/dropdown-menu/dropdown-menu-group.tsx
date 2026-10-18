import type { ReactElement } from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props): ReactElement {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}
export { DropdownMenuGroup };
