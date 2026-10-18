import type { ReactElement } from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';

function ContextMenuPortal({
  ...props
}: ContextMenuPrimitive.Portal.Props): ReactElement {
  return <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props} />;
}
export { ContextMenuPortal };
