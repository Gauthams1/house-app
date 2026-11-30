import type { ReactElement } from 'react';
import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';

function CollapsibleTrigger({
  ...props
}: CollapsiblePrimitive.Trigger.Props): ReactElement {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />;
}
export { CollapsibleTrigger };
