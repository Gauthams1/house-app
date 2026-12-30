import type { Pan, PlanBounds } from './plan-bounds';
export interface ViewSize {
  width: number;
  height: number;
}
/** What the plan shows: a frame in metres, fitted to a size in pixels, then zoomed and panned. */
export interface PlanView {
  size: ViewSize;
  frame: PlanBounds;
  zoom: number;
  pan: Pan;
  /** Space kept around a fitted frame, in pixels. */
  inset?: number | undefined;
}
export type PlanPosition = Pick<PlanView, 'zoom' | 'pan'>;
/** Model geometry is drawn at 50 units per metre. */
export const UNITS = 50;
export const ZOOM = { min: 0.25, max: 16, step: 1.25 } as const;
/** Room for dimension lines and floating controls around a fitted frame. */
const INSET = 84;

export function clampZoom(zoom: number): number {
  return Math.min(ZOOM.max, Math.max(ZOOM.min, zoom));
}
/** Pixels per drawing unit. */
export function viewScale({ size, frame, zoom, inset = INSET }: PlanView): number {
  const width = size.width - 2 * Math.min(inset, size.width * 0.1);
  const height = size.height - 2 * Math.min(inset, size.height * 0.12);
  return zoom * Math.min(width / (frame.width * UNITS), height / (frame.depth * UNITS));
}
/** Pixels per metre at this zoom. */
export function pixelsPerMetre(view: PlanView): number {
  return viewScale(view) * UNITS;
}
/** Close enough for thin line work and a dimension for every room. */
export function isDetailed(view: PlanView): boolean {
  return pixelsPerMetre(view) >= 18;
}
/** Screen position, in pixels from the top left, of a point given in metres. */
export function toScreen(view: PlanView, point: Pan): Pan {
  const { size, frame, pan } = view;
  const scale = pixelsPerMetre(view);
  return {
    x: size.width / 2 + pan.x + (point.x - frame.minX - frame.width / 2) * scale,
    y: size.height / 2 + pan.y + (point.y - frame.minY - frame.depth / 2) * scale,
  };
}
/** The place in metres that is drawn at a screen position. */
export function toPlot(view: PlanView, { x, y }: Pan): Pan {
  const zero = toScreen(view, { x: 0, y: 0 });
  const scale = pixelsPerMetre(view);
  return { x: (x - zero.x) / scale, y: (y - zero.y) / scale };
}
export function viewTransform(view: PlanView): string {
  const { x, y } = toScreen(view, { x: 0, y: 0 });
  return `translate(${String(x)} ${String(y)}) scale(${String(viewScale(view))})`;
}
/** Zooms while the point under `at` (pixels from the top left) stays where it is. */
export function zoomAt(
  position: PlanPosition,
  factor: number,
  size: ViewSize,
  at: Pan = { x: size.width / 2, y: size.height / 2 },
): PlanPosition {
  const zoom = clampZoom(position.zoom * factor);
  const ratio = zoom / position.zoom;
  const x = at.x - size.width / 2;
  const y = at.y - size.height / 2;
  return {
    zoom,
    pan: {
      x: x - (x - position.pan.x) * ratio,
      y: y - (y - position.pan.y) * ratio,
    },
  };
}
