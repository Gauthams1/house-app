import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import type { PlanCamera } from './usePlanFrame';
import { ZoomControl } from './ZoomControl';
export function PlanCanvasControls({
  camera,
  zoom,
  setZoom,
}: {
  camera: PlanCamera;
  zoom: number;
  setZoom: (zoom: number) => void;
}): ReactElement {
  return (
    <>
      {camera.hasPlot && (
        <Button type="button" className="fit-plot" onClick={camera.fitPlot}>
          Fit plot
        </Button>
      )}
      <ZoomControl zoom={zoom} setZoom={setZoom} fit={camera.fit} />
    </>
  );
}
