import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { circulationMetrics } from '@house/project-model';
import type { Building } from '@house/project-model';
interface Props {
  element: Element;
  building: Building | undefined;
}
/** Treads as modelled in 3D, and an arrow that always points up. */
export function CirculationShape({ element: e, building }: Props): ReactElement {
  const [w, d] = [e.width * 50, e.depth * 50];
  const { rise, risers } = circulationMetrics(e, { building });
  const treads = building && e.circulation ? risers - 1 : Math.round(e.depth / 0.28);
  return (
    <>
      <rect className="body" width={w} height={d} />
      {e.kind === 'stair' && <path className="detail" d={treadLines(treads, w, d)} />}
      <path className="direction" d={arrow(w / 2, d, rise >= 0)} />
    </>
  );
}
function treadLines(count: number, width: number, depth: number): string {
  return Array.from(
    { length: Math.max(0, count - 1) },
    (_, i): string => `M0 ${String(((i + 1) * depth) / count)}H${String(width)}`,
  ).join('');
}
/** Starts at the low end with a dot and ends at the high end with an arrowhead. */
function arrow(x: number, depth: number, upAlongDepth: boolean): string {
  const [low, high] = upAlongDepth ? [8, depth - 8] : [depth - 8, 8];
  const back = upAlongDepth ? -8 : 8;
  const at = String(x);
  return [
    `M${String(x - 2.5)} ${String(low)}a2.5 2.5 0 0 1 5 0a2.5 2.5 0 0 1 -5 0`,
    `M${at} ${String(low)}V${String(high)}`,
    `M${String(x - 6)} ${String(high + back)}L${at} ${String(high)}L${String(x + 6)} ${String(high + back)}`,
  ].join('');
}
