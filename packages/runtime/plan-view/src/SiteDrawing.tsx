import type { ReactElement } from 'react';
import type { Building } from '@house/project-model';
import type { Start } from './plan-bounds';
import { PlotShadow } from './shapes/PlanShadows';
interface Props {
  building: Building;
  /** Where the first room of an empty floor can stand. */
  start?: Start | undefined;
}
/**
 * The plot, its property line and the setback line the house must stay inside. An empty
 * floor above or below the ground floor also shows where the house stands.
 */
export function SiteDrawing({ building, start }: Props): ReactElement {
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
      {start?.on === 'house' && (
        <rect
          className="house"
          x={start.frame.minX * 50}
          y={start.frame.minY * 50}
          width={start.frame.width * 50}
          height={start.frame.depth * 50}
        />
      )}
    </g>
  );
}
