import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
export function PlotDrawing(): ReactElement | null {
  const building = useWorkspace().building;
  if (!building) return null;
  const { plot: p, footprint: f } = building;
  return (
    <g
      className="plot-drawing"
      role="group"
      aria-label="Plot, setbacks and house footprint"
      pointerEvents="none"
    >
      <rect className="plot-boundary" width={p.width * 50} height={p.depth * 50} />
      <rect
        className="plot-setbacks"
        x={p.left * 50}
        y={p.front * 50}
        width={(p.width - p.left - p.right) * 50}
        height={(p.depth - p.front - p.rear) * 50}
      />
      <rect
        className="house-footprint"
        x={f.x * 50}
        y={f.y * 50}
        width={f.width * 50}
        height={f.depth * 50}
      />
      <text x="12" y="-12">
        Plot {p.width} × {p.depth} m · N {p.north}°
      </text>
    </g>
  );
}
