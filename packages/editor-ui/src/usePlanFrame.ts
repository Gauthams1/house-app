import { useState } from 'react';
import type { RootState } from '@house/editor-state';
import { planBounds } from './plan-bounds';
import type { Pan, PlanBounds } from './plan-bounds';
import { useViewKey } from './useViewKey';
export interface PlanCamera {
  frame: PlanBounds;
  pan: Pan;
  fit: () => void;
  fitPlot: () => void;
  panBy: (dx: number, dy: number) => void;
  hasPlot: boolean;
}
export function usePlanFrame(state: RootState['workspace']): PlanCamera {
  const [frame, setFrame] = useState(() => planBounds(state.elements));
  const [plot, setPlot] = useState(false);
  const [pan, setPan] = useState<Pan>({ x: 0, y: 0 });
  const building = state.building;
  const resetPan = (): void => {
    setPan({ x: 0, y: 0 });
  };
  const camera: PlanCamera = {
    frame:
      plot && building
        ? { minX: 0, minY: 0, width: building.plot.width, depth: building.plot.depth }
        : frame,
    pan,
    hasPlot: !!building,
    fit: (): void => {
      setPlot(false);
      setFrame(planBounds(state.elements));
      resetPan();
    },
    fitPlot: (): void => {
      setPlot(true);
      resetPan();
    },
    panBy: (dx, dy): void => {
      setPan((p): Pan => ({ x: p.x + dx, y: p.y + dy }));
    },
  };
  useViewKey('f', camera.fit);
  return camera;
}
