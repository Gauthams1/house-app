import { memo } from 'react';
import type { ReactElement } from 'react';
import { wallPath } from './geometry/wall-path';
import type { WallRun } from './geometry/wall-runs';
/** All walls of the floor as one shape, so junctions never show a seam. */
export const PlanWalls = memo(function PlanWalls({
  runs,
}: {
  runs: WallRun[];
}): ReactElement {
  return (
    <g className="plan-walls">
      <path className="low" d={wallPath(runs, false)} />
      <path className="solid" d={wallPath(runs, true)} />
    </g>
  );
});
