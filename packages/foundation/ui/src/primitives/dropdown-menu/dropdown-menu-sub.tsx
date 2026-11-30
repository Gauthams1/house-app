import type { ReactElement } from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props): ReactElement {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />;
}
export { DropdownMenuSub };
