import type { ModelElement } from '../element-schema';
import type { ProjectFile } from '../project-file';
import { worldPoint } from '../spatial-coordinates';
import type { Building } from './building-schema';
import { traitsOf } from '../element-schema';
const EPSILON = 1e-6;
export interface Box {
  x: number;
  y: number;
  right: number;
  bottom: number;
}
/** Furniture, vehicles, stairs and ramps: the freely placed objects. */
export function isPlacedObject(e: ModelElement): boolean {
  return traitsOf(e).placedObject;
}
/**
 * Axis-aligned bounds of the rotated footprint. Furniture and vehicles are placed by
 * their centre; stairs and ramps by their top-left corner (see house_server_info).
 */
export function objectBox(e: ModelElement): Box {
  const ox = e.kind === 'furniture' ? -e.width / 2 : 0;
  const oy = e.kind === 'furniture' ? -e.depth / 2 : 0;
  const corners = [
    { x: ox, y: oy },
    { x: ox + e.width, y: oy },
    { x: ox + e.width, y: oy + e.depth },
    { x: ox, y: oy + e.depth },
  ].map((p) => worldPoint(e, p));
  const xs = corners.map((p): number => p.x);
  const ys = corners.map((p): number => p.y);
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}
/** Furthest distance (m) by which the box leaves the plot rectangle; 0 when inside. */
export function plotOverflow(box: Box, plot: Building['plot']): number {
  return Math.max(0, -box.x, -box.y, box.right - plot.width, box.bottom - plot.depth);
}
const metres = (n: number): string => n.toFixed(2).replace(/^-0\.00$/, '0.00');
/** Overflow of every placed object against the file's current plot, keyed by id. */
export function placementOverflows(file: ProjectFile): Map<string, number> {
  const plot = file.building?.plot;
  const overflows = new Map<string, number>();
  if (!plot) return overflows;
  for (const e of file.elements.filter(isPlacedObject))
    overflows.set(e.id, plotOverflow(objectBox(e), plot));
  return overflows;
}
function outsideMessage(e: ModelElement, box: Box, plot: Building['plot']): string {
  return (
    `${e.name} (${e.id}) would extend outside the plot: its footprint spans ` +
    `x ${metres(box.x)}–${metres(box.right)} m and y ${metres(box.y)}–${metres(box.bottom)} m, ` +
    `but the plot is ${metres(plot.width)} × ${metres(plot.depth)} m ` +
    `(x 0–${metres(plot.width)}, y 0–${metres(plot.depth)}). ` +
    'Move or resize it, or enlarge the plot first.'
  );
}
/**
 * Mutation-path guard. An object may not newly leave the plot, but one that already
 * did (legacy files) is only rejected when an edit pushes it further out; unchanged
 * legacy objects never block unrelated edits. `before` was taken before the command.
 */
export function assertPlacedInsidePlot(
  before: Map<string, number>,
  file: ProjectFile,
): void {
  const plot = file.building?.plot;
  if (!plot) return;
  const offenders = file.elements.filter((e): boolean => {
    const now = plotOverflow(objectBox(e), plot);
    return isPlacedObject(e) && now > EPSILON && now > (before.get(e.id) ?? 0) + EPSILON;
  });
  const first = offenders[0];
  if (!first) return;
  const more = offenders.length > 1 ? ` (${String(offenders.length - 1)} more)` : '';
  throw new Error(`${outsideMessage(first, objectBox(first), plot)}${more}`);
}
