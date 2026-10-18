import { Button } from '@house/ui';
import type { ReactElement } from 'react';
interface Props {
  zoom: number;
  setZoom: (zoom: number) => void;
  fit?: () => void;
}
export function ZoomControl({ zoom, setZoom, fit }: Props): ReactElement {
  return (
    <div className="zoom">
      <Button
        type="button"
        aria-label="Zoom out"
        disabled={zoom <= 0.6}
        onClick={(): void => {
          setZoom(Math.max(0.6, zoom - 0.1));
        }}
      >
        −
      </Button>
      <output>{Math.round(zoom * 100)}%</output>
      <Button
        type="button"
        aria-label="Zoom in"
        disabled={zoom >= 1.2}
        onClick={(): void => {
          setZoom(Math.min(1.2, zoom + 0.1));
        }}
      >
        +
      </Button>
      <Button
        type="button"
        onClick={(): void => {
          setZoom(1);
          fit?.();
        }}
      >
        Fit
      </Button>
    </div>
  );
}
