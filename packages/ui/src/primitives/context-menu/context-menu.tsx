import type { ReactElement } from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';

function ContextMenu({ ...props }: ContextMenuPrimitive.Root.Props): ReactElement {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />;
}
export { ContextMenu };
