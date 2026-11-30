import type { ReactElement } from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';

function CollapsibleContent({
  ...props
}: CollapsiblePrimitive.Panel.Props): ReactElement {
  return <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />;
}
export { CollapsibleContent };
