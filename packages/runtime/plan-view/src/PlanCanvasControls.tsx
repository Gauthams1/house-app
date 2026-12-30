import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import type { PlanCamera } from './usePlanCamera';
import { ZoomControl } from './ZoomControl';
export function PlanCanvasControls({ camera }: { camera: PlanCamera }): ReactElement {
  return (
    <>
      {camera.hasPlot && (
        <Button type="button" className="fit-plot" onClick={camera.fitPlot}>
          Fit plot
        </Button>
      )}
      <ZoomControl zoom={camera.zoom} zoomBy={camera.zoomBy} fit={camera.fit} />
    </>
  );
}
