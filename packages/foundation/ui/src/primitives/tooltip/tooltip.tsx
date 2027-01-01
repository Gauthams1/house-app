import { useRef } from 'react';
import type { ReactElement } from 'react';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';

/** Escape closes a tip, but the key still belongs to the panel or dialog under it. */
function Tooltip({ ...props }: TooltipPrimitive.Root.Props): ReactElement {
  const actions = useRef<TooltipPrimitive.Root.Actions>(null);
  return (
    <TooltipPrimitive.Root
      data-slot="tooltip"
      actionsRef={actions}
      onOpenChange={(_open, details): void => {
        if (details.reason !== 'escape-key') return;
        details.cancel();
        details.allowPropagation();
        actions.current?.close();
      }}
      {...props}
    />
  );
}
export { Tooltip };
