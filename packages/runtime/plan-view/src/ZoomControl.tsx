import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { ZOOM } from './plan-camera';
interface Props {
  zoom: number;
  zoomBy: (factor: number) => void;
  fit: () => void;
}
export function ZoomControl({ zoom, zoomBy, fit }: Props): ReactElement {
  return (
    <div className="zoom">
      <Button
        type="button"
        aria-label="Zoom out"
        disabled={zoom <= ZOOM.min}
        onClick={(): void => {
          zoomBy(1 / ZOOM.step);
        }}
      >
        −
      </Button>
      <output>{Math.round(zoom * 100)}%</output>
      <Button
        type="button"
        aria-label="Zoom in"
        disabled={zoom >= ZOOM.max}
        onClick={(): void => {
          zoomBy(ZOOM.step);
        }}
      >
        +
      </Button>
      <Button type="button" onClick={fit}>
        Fit
      </Button>
    </div>
  );
}
