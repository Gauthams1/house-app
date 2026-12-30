import { pixelsPerMetre, toPlot } from '../plan-camera';
import type { PlanView } from '../plan-camera';
/** A piece of the grid that covers the view, in metres. */
export interface GridPatch {
  /** Metres between two lines. */
  step: number;
  x: number;
  y: number;
  right: number;
  bottom: number;
}
const STEPS = [1, 5, 10, 50];
/** Lines closer together than this would look like a tone, in pixels. */
const LEAST = 18;
/** The patch grows and moves by this many lines at once. */
const BLOCK = 20;
export function gridStep(scale: number): number {
  return STEPS.find((step): boolean => step * scale >= LEAST) ?? 50;
}
/**
 * The grid under a view. It stays the same while the view moves inside a block, so that
 * panning does not draw it again.
 */
export function gridPatch(view: PlanView): GridPatch {
  const step = gridStep(pixelsPerMetre(view));
  const block = step * BLOCK;
  const { width, height } = view.size;
  const from = toPlot(view, { x: 0, y: 0 });
  const to = toPlot(view, { x: width, y: height });
  return {
    step,
    x: Math.floor(from.x / block) * block,
    y: Math.floor(from.y / block) * block,
    right: Math.ceil(to.x / block) * block,
    bottom: Math.ceil(to.y / block) * block,
  };
}
/** All its lines as one path, in drawing units. */
export function gridPath({ step, x, y, right, bottom }: GridPatch): string {
  const lines = (from: number, to: number, draw: (at: string) => string): string =>
    Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) =>
      draw(units(from + i * step)),
    ).join('');
  return (
    lines(x, right, (at) => `M${at} ${units(y)}V${units(bottom)}`) +
    lines(y, bottom, (at) => `M${units(x)} ${at}H${units(right)}`)
  );
}
function units(metres: number): string {
  return String(metres * 50);
}
