import { useState } from 'react';
import type { RefObject } from 'react';
import type { RootState } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { planBounds } from './plan-bounds';
import type { Pan, PlanBounds } from './plan-bounds';
import { toScreen, zoomAt } from './plan-camera';
import type { PlanPosition, PlanView } from './plan-camera';
import { useElementSize } from './useElementSize';
import { useViewKey } from './useViewKey';
export interface PlanCamera extends PlanView {
  hasPlot: boolean;
  fit: () => void;
  fitPlot: () => void;
  panBy: (dx: number, dy: number) => void;
  zoomBy: (factor: number, at?: Pan) => void;
  /** Brings a place, in metres, into the middle when it lies outside the view. */
  reveal: (at: Pan) => void;
}
const centred: Pan = { x: 0, y: 0 };
/** Room kept around a place that is brought into view, in pixels. */
const MARGIN = 40;
export function usePlanCamera(
  surface: RefObject<HTMLElement | null>,
  state: RootState['workspace'],
): PlanCamera {
  const size = useElementSize(surface, { width: 800, height: 580 });
  const [frame, setFrame] = useState<PlanBounds>(() => planBounds(state.elements));
  const [position, setPosition] = usePosition();
  const plot = state.building?.plot;
  const show = (next: PlanBounds): void => {
    setFrame(next);
    setPosition({ zoom: 1, pan: centred });
  };
  const camera: PlanCamera = {
    ...position,
    size,
    frame,
    hasPlot: !!plot,
    fit: (): void => {
      show(planBounds(state.elements));
    },
    fitPlot: (): void => {
      if (plot) show({ minX: 0, minY: 0, width: plot.width, depth: plot.depth });
    },
    panBy: (dx, dy): void => {
      setPosition(({ zoom, pan }): PlanPosition => ({
        zoom,
        pan: { x: pan.x + dx, y: pan.y + dy },
      }));
    },
    zoomBy: (factor, at): void => {
      setPosition((p): PlanPosition => zoomAt(p, factor, size, at));
    },
    reveal: (place): void => {
      const { x, y } = toScreen({ ...position, size, frame }, place);
      if (isIn(x, size.width) && isIn(y, size.height)) return;
      setPosition(({ zoom, pan }): PlanPosition => ({
        zoom,
        pan: { x: pan.x + size.width / 2 - x, y: pan.y + size.height / 2 - y },
      }));
    },
  };
  useViewKey('f', camera.fit);
  return camera;
}
const isIn = (at: number, end: number): boolean => at >= MARGIN && at <= end - MARGIN;
type Change = PlanPosition | ((position: PlanPosition) => PlanPosition);
/** Starts at the preferred zoom and returns to it when that preference changes. */
function usePosition(): [PlanPosition, (change: Change) => void] {
  const base = usePreferences().zoom;
  const start: PlanPosition = { zoom: base, pan: centred };
  const [local, setLocal] = useState({ base, position: start });
  const current = local.base === base ? local.position : start;
  return [
    current,
    (change): void => {
      setLocal((l) => {
        const from = l.base === base ? l.position : start;
        return { base, position: typeof change === 'function' ? change(from) : change };
      });
    },
  ];
}
