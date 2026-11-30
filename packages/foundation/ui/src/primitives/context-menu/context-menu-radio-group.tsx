import type { ReactElement } from 'react';
import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';

function ContextMenuRadioGroup({
  ...props
}: ContextMenuPrimitive.RadioGroup.Props): ReactElement {
  return (
    <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />
  );
}
export { ContextMenuRadioGroup };
