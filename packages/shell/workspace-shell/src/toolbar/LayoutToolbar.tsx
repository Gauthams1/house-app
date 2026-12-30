import type { ReactElement } from 'react';
import { IconButton } from '@house/ui';
import { usePanelController, defaultLayout, focusCanvas } from '@house/panel-system';
import type { PanelDefinition } from '@house/panel-system';
export function LayoutToolbar({ panels }: { panels: PanelDefinition[] }): ReactElement {
  const { focused, toggleFocus, dispatch } = usePanelController();
  return (
    <div className="house-layout-toolbar" aria-label="Workspace layout">
      <span>
        Adaptive Canvas <small>+ Precision BIM</small>
      </span>
      <IconButton
        icon="full"
        label={focused ? 'Restore panels' : 'Focus canvas'}
        onClick={(): void => {
          toggleFocus();
          focusCanvas();
        }}
      />
      <IconButton
        icon="refresh"
        label="Reset layout"
        onClick={(): void => {
          dispatch({ type: 'reset', layout: defaultLayout(panels) });
        }}
      />
    </div>
  );
}
