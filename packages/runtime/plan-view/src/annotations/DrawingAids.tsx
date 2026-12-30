import type { ReactElement } from 'react';
import { lengthLabel, usePreferences, useWorkspace } from '@house/editor-react';
import { pixelsPerMetre } from '../plan-camera';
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
/** Average width of a letter on the drawing, in pixels. */
const LETTER = 6.2;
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
  const label = lengthLabel(metres, preferences);
  const left = -13 - label.length * LETTER;
  return (
    <g className="scale-bar" transform={`translate(${String(x)} ${String(y)})`}>
      <rect x={left} y={-15} width={width + 6 - left} height={22} />
      <path d={`M0 -5V0H${String(width)}V-5M${String(width / 2)} -3V0`} />
      <text x={-7}>{label}</text>
    </g>
  );
}
