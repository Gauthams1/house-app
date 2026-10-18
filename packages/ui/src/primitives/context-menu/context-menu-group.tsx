import type { ReactElement } from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';

function ContextMenuGroup({ ...props }: ContextMenuPrimitive.Group.Props): ReactElement {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />;
}
export { ContextMenuGroup };
