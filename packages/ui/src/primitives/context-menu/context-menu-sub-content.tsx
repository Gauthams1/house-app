import type { ReactElement } from 'react';
import * as React from 'react';
import { ContextMenuContent } from './context-menu-content';

function ContextMenuSubContent({
  ...props
}: React.ComponentProps<typeof ContextMenuContent>): ReactElement {
  return (
    <ContextMenuContent
      data-slot="context-menu-sub-content"
      className="cn-menu-target cn-menu-translucent shadow-lg"
      side="right"
      {...props}
    />
  );
}
export { ContextMenuSubContent };
