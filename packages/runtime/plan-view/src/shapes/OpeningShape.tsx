import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { swingDirection } from '@house/project-model';
interface Props {
  element: Element;
  /** Thickness of the wall that holds the opening, in metres. */
  thickness: number;
}
export function WindowShape({ element: e, thickness }: Props): ReactElement {
  const length = String(e.width * 50);
  return (
    <>
      <rect
        className="frame"
        x={-thickness * 25}
        width={thickness * 50}
        height={length}
      />
      <path className="pane" d={`M0 0V${length}`} />
      <path className="hit" d={`M0 0V${length}`} />
    </>
  );
}
/** One leaf, open at a right angle, exactly as the 3D model shows it. */
export function DoorShape({ element: e }: { element: Element }): ReactElement {
  const span = e.width * 50;
  const right = e.opening?.hinge === 'right';
  const hinge = String(right ? span : 0);
  const closed = String(right ? 0 : span);
  const reach = swingDirection(e.opening) * span;
  const sweep = reach > 0 === right ? '1' : '0';
  const arc = `A${String(span)} ${String(span)} 0 0 ${sweep} ${String(reach)} ${hinge}`;
  return (
    <>
      <path className="sweep" d={`M0 ${hinge}V${closed}${arc}z`} />
      <path className="swing" d={`M0 ${closed}${arc}`} />
      <path className="leaf" d={`M0 ${hinge}h${String(reach)}`} />
      <path
        className="hit"
        d={`M0 ${hinge}h${String(reach)}M0 ${closed}${arc}M0 0V${String(span)}`}
      />
    </>
  );
}
