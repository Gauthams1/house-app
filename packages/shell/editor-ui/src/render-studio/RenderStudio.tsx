import { Button } from '@house/ui';
import { useRef } from 'react';
import { useRenderStatus } from './useRenderStatus';
import { useRenderPanel } from './useRenderPanel';
import type { ReactElement, ReactNode } from 'react';
import type { BuildingView } from '../BuildingViewControls';
import { RenderPanel } from './RenderPanel';
import { useRenderExport } from './useRenderExport';
import './render-studio.css';
export function RenderStudio({
  children,
  view,
  capture,
}: {
  children: ReactNode;
  view: BuildingView;
  capture: () => Promise<Blob>;
}): ReactElement {
  const { open, trigger, close, toggle } = useRenderPanel();
  const output = useRenderExport(capture);
  const root = useRef<HTMLDivElement>(null);
  const status = useRenderStatus(root);
  return (
    <div className="render-studio" ref={root}>
      <div className="render-actions">
        <Button
          type="button"
          ref={trigger}
          aria-expanded={open}
          aria-controls="render-panel"
          onClick={toggle}
        >
          Render
        </Button>
        <Button type="button" disabled={output.busy} onClick={output.run}>
          {output.busy ? 'Exporting…' : 'Export PNG'}
        </Button>
        <span role="status">{output.message || status}</span>
      </div>
      <div className="render-workbench">
        <div className="render-viewport">{children}</div>
        {open ? (
          <RenderPanel view={view} close={close} />
        ) : (
          <div id="render-panel" hidden />
        )}
      </div>
    </div>
  );
}
