import type { ReactElement } from 'react';
import type { Building } from '@house/project-model';
import { PlotShadow } from './shapes/PlanShadows';
/** The plot, its property line and the setback line the house must stay inside. */
export function SiteDrawing({ building }: { building: Building }): ReactElement {
  const p = building.plot;
  return (
    <g className="plan-site">
      <PlotShadow building={building} />
      <rect className="property" width={p.width * 50} height={p.depth * 50} />
      <rect
        className="setback"
        x={p.left * 50}
        y={p.front * 50}
        width={(p.width - p.left - p.right) * 50}
        height={(p.depth - p.front - p.rear) * 50}
      />
    </g>
  );
}
