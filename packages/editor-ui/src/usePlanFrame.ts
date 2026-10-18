import { useState } from 'react';
import type { RootState } from '@house/editor-state';
import { planBounds } from './plan-bounds';
import type { PlanBounds } from './plan-bounds';
export interface PlanCamera {
  frame: PlanBounds;
  fit: () => void;
  fitPlot: () => void;
  hasPlot: boolean;
}
export function usePlanFrame(state: RootState['workspace']): PlanCamera {
  const [frame, setFrame] = useState(() => planBounds(state.elements));
  const [plot, setPlot] = useState(false);
  const building = state.building;
  return {
    frame:
      plot && building
        ? { minX: 0, minY: 0, width: building.plot.width, depth: building.plot.depth }
        : frame,
    hasPlot: !!building,
    fit: (): void => {
      setPlot(false);
      setFrame(planBounds(state.elements));
    },
    fitPlot: (): void => {
      setPlot(true);
    },
  };
}
