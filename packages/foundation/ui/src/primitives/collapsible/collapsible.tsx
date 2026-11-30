import type { ReactElement } from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props): ReactElement {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}
export { Collapsible };
