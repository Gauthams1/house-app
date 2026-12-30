import { useCallback, useMemo, useState } from 'react';
import type { RefObject } from 'react';
import type { RootState } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { floorFrame } from './plan-bounds';
import type { Pan, PlanBounds } from './plan-bounds';
import { toScreen, ZOOM, zoomAt } from './plan-camera';
import type { PlanPosition, PlanView } from './plan-camera';
import { useElementSize } from './useElementSize';
import { useViewKey } from './useViewKey';
export interface PlanCamera extends PlanView {
  hasPlot: boolean;
  fit: () => void;
  fitPlot: () => void;
  /** Back to 100%, with the middle of the view where it is. */
  reset: () => void;
  panBy: (dx: number, dy: number) => void;
  zoomBy: (factor: number, at?: Pan) => void;
  /** Brings a place, in metres, into the middle when it lies outside the view. */
  reveal: (at: Pan) => void;
}
const centred: Pan = { x: 0, y: 0 };
/** Room kept around a place that is brought into view, in pixels. */
const MARGIN = 40;
/** The view of the open floor. It keeps its identity until the view or the floor changes. */
export function usePlanCamera(
  surface: RefObject<HTMLElement | null>,
  state: RootState['workspace'],
): PlanCamera {
  const size = useElementSize(surface, { width: 800, height: 580 });
  const { elements, building, activeLevel } = state;
  const [frame, setFrame] = useState<PlanBounds>(() => floorFrame(state));
  const [position, move] = usePosition();
  const camera = useMemo((): PlanCamera => {
    const show = (next: PlanBounds): void => {
      setFrame(next);
      move(() => ({ zoom: 1, pan: centred }));
    };
    const view: PlanView = { ...position, size, frame };
    const plot = building?.plot;
    return {
      ...view,
      hasPlot: !!plot,
      fit: (): void => {
        show(floorFrame({ elements, building, activeLevel }));
      },
      fitPlot: (): void => {
        if (plot) show({ minX: 0, minY: 0, width: plot.width, depth: plot.depth });
      },
      reset: (): void => {
        move((p) => zoomAt(p, 1 / p.zoom, size));
      },
      panBy: (dx, dy): void => {
        move(({ zoom, pan }) => ({ zoom, pan: { x: pan.x + dx, y: pan.y + dy } }));
      },
      zoomBy: (factor, at): void => {
        move((p) => zoomAt(p, factor, size, at));
      },
      reveal: (place): void => {
        const { x, y } = toScreen(view, place);
        const isIn = (v: number, end: number): boolean =>
          v >= MARGIN && v <= end - MARGIN;
        if (isIn(x, size.width) && isIn(y, size.height)) return;
        move(({ zoom, pan }) => ({
          zoom,
          pan: { x: pan.x + size.width / 2 - x, y: pan.y + size.height / 2 - y },
        }));
      },
    };
  }, [position, move, size, frame, building, elements, activeLevel]);
  useCameraKeys(camera);
  return camera;
}
function useCameraKeys({ fit, zoomBy }: PlanCamera): void {
  useViewKey('f', fit);
  useViewKey('+=', () => {
    zoomBy(ZOOM.step);
  });
  useViewKey('-', () => {
    zoomBy(1 / ZOOM.step);
  });
}
type Change = (position: PlanPosition) => PlanPosition;
/** Starts at the preferred zoom and returns to it when that preference changes. */
function usePosition(): [PlanPosition, (change: Change) => void] {
  const base = usePreferences().zoom;
  const start = useMemo((): PlanPosition => ({ zoom: base, pan: centred }), [base]);
  const [local, setLocal] = useState({ base, position: start });
  const move = useCallback(
    (change: Change): void => {
      setLocal((l) => ({
        base,
        position: change(l.base === base ? l.position : start),
      }));
    },
    [base, start],
  );
  return [local.base === base ? local.position : start, move];
}
