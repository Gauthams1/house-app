import { memo } from 'react';
import type { ReactElement } from 'react';
import { gridPath } from './grid-patch';
import type { GridPatch } from './grid-patch';
/** Faint lines at whole metres, under the house. */
export const PlanGrid = memo(function PlanGrid(patch: GridPatch): ReactElement {
  return <path className="plan-grid" d={gridPath(patch)} />;
});
