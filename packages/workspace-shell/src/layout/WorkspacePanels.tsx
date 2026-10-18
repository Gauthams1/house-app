import { useRef } from 'react';
import type { ComponentProps, ReactElement } from 'react';
import {
  PanelRail,
  ToolWindow,
  useContainerWidth,
  usePanelEscape,
  usePanelController,
} from '@house/panel-system';
import type { WorkspaceShell } from '../composition/WorkspaceShell';
import { LayoutToolbar } from '../toolbar/LayoutToolbar';
export function WorkspacePanels({
  panels,
  children,
  toolbar,
  openSettings,
}: ComponentProps<typeof WorkspaceShell>): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(ref);
  const { message } = usePanelController();
  usePanelEscape(ref, width);
  return (
    <>
      <LayoutToolbar panels={panels} />
      {toolbar}
      <div ref={ref} className="house-workbench">
        <PanelRail
          side="left"
          panels={panels}
          width={width}
          openSettings={openSettings}
        />
        {panels.map((panel) => (
          <ToolWindow key={panel.id} panel={panel} panels={panels} width={width} />
        ))}
        <main
          className="house-drawing-stage"
          id="house-drawing"
          tabIndex={-1}
          aria-label="Design workspace"
        >
          {children}
        </main>
        <PanelRail
          side="right"
          panels={panels}
          width={width}
          openSettings={openSettings}
        />
      </div>
      {message && (
        <p className="house-layout-status" role="status">
          {message}
        </p>
      )}
    </>
  );
}
