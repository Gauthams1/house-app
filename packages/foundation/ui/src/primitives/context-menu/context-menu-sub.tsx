import type { ReactElement } from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';

function ContextMenuSub({
  ...props
}: ContextMenuPrimitive.SubmenuRoot.Props): ReactElement {
  return <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props} />;
}
export { ContextMenuSub };
