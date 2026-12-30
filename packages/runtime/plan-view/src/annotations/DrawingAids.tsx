import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { lengthLabel, usePreferences, useWorkspace } from '@house/editor-react';
import { objectBox } from '@house/project-model';
import { pixelsPerMetre, toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
/** Points up, around its own middle. */
export const NORTH_ARROW = 'M0 -13L6 7L0 3L-6 7z';
export function NorthArrow({ x, y }: { x: number; y: number }): ReactElement {
  const north = useWorkspace().building?.plot.north ?? 0;
  return (
    <g
      className="north"
      transform={`translate(${String(x)} ${String(y)}) rotate(${String(north)})`}
    >
      <path d={NORTH_ARROW} />
      <text y={-17}>N</text>
    </g>
  );
}
const lengths = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
/** A round length between 50 and 150 pixels long. */
export function scaleLength(pixelsPerMetre: number): number {
  return lengths.find((m): boolean => m * pixelsPerMetre >= 50) ?? 50;
}
export function ScaleBar({ view }: { view: PlanView }): ReactElement {
  const preferences = usePreferences();
  const metres = scaleLength(pixelsPerMetre(view));
  const width = metres * pixelsPerMetre(view);
  const x = view.size.width - 16 - width;
  const y = view.size.height - 14;
  return (
    <g className="scale-bar" transform={`translate(${String(x)} ${String(y)})`}>
      <path d={`M0 -5V0H${String(width)}V-5M${String(width / 2)} -3V0`} />
      <text x={-7}>{lengthLabel(metres, preferences)}</text>
    </g>
  );
}
/** Rows of dimensions above the house; a tag there would cover them. */
const DIMENSIONS = 62;
/** Names the selected object just above it, or below it where the dimensions are. */
export function SelectionTag({
  element: e,
  view,
  houseTop,
}: {
  element: Element;
  view: PlanView;
  /** North face of the house, in metres. */
  houseTop: number;
}): ReactElement {
  const box = objectBox(e);
  const top = toScreen(view, { x: (box.x + box.right) / 2, y: box.y });
  const bottom = toScreen(view, { x: box.x, y: box.bottom }).y;
  const face = toScreen(view, { x: 0, y: houseTop }).y;
  const above = top.y - 9;
  const covers = above > face - DIMENSIONS && above < face;
  return (
    <text className="selection-tag" x={top.x} y={covers ? bottom + 18 : above}>
      {e.name}
    </text>
  );
}
