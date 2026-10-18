import type { ReactElement } from 'react';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';

function Tooltip({ ...props }: TooltipPrimitive.Root.Props): ReactElement {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}
export { Tooltip };
