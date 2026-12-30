import type { ReactElement } from 'react';
import type { Point } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { footprint } from '../geometry/footprint';
import type { Held } from '../moving/useMove';
import { pixelsPerMetre, toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
interface Props {
  view: PlanView;
  /** The element the keyboard is on. */
  marked: Element | undefined;
  selected: Element | undefined;
  held: Held | undefined;
}
/** Marks on the plan, in pixels: focus ring, corners of the selected room, guide lines. */
export function PlanMarks({ view, marked, selected, held }: Props): ReactElement {
  const outline = (e: Element, around = 0): string =>
    closed(footprint(e, around / pixelsPerMetre(view)).map((p) => toScreen(view, p)));
  return (
    <svg className="plan-marks" aria-hidden="true">
      {selected?.kind === 'room' && (
        <path className="corners" d={corners(selected, view)} />
      )}
      {held?.guides.map(({ from, to }) => {
        const [a, b] = [toScreen(view, from), toScreen(view, to)];
        const d = `M${sharp(a)}L${sharp(b)}`;
        return <path key={d} className="guide" d={d} />;
      })}
      {held?.reason && <path className="refused" d={outline(held.next)} />}
      {marked && (
        <>
          <path className="ring-edge" d={outline(marked, RING)} />
          <path className="ring" d={outline(marked, RING)} />
        </>
      )}
    </svg>
  );
}
/** Space between an element and the focus ring around it, in pixels. */
const RING = 4;
function closed(points: Point[]): string {
  return `M${points.map(({ x, y }) => `${String(x)} ${String(y)}`).join('L')}Z`;
}
function sharp({ x, y }: Point): string {
  return `${String(Math.floor(x) + 0.5)} ${String(Math.floor(y) + 0.5)}`;
}
/** Length of a corner mark, in pixels. A small room gets shorter ones. */
const CORNER = 11;
/** The four corners of an element, as short thick angles. */
export function corners(e: Element, view: PlanView): string {
  const points = footprint(e).map((p) => toScreen(view, p));
  return points
    .map((p, i): string => {
      const before = points[(i + 3) % 4] ?? p;
      const after = points[(i + 1) % 4] ?? p;
      return `M${toward(p, before)}L${String(p.x)} ${String(p.y)}L${toward(p, after)}`;
    })
    .join('');
}
function toward(from: Point, to: Point): string {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const share = Math.min(CORNER, length / 3) / length;
  const { x, y } = { x: to.x - from.x, y: to.y - from.y };
  return `${String(from.x + x * share)} ${String(from.y + y * share)}`;
}
