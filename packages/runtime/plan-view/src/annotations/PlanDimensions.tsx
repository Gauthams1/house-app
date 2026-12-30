import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { lengthLabel, usePreferences } from '@house/editor-react';
import { roomBounds } from '@house/project-model';
import { planBounds } from '../plan-bounds';
import { isDetailed, toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
import { faceChain } from './face-chain';
/** Distance from the house to the room chain and to the overall size, in pixels. */
const CHAIN = 24;
const OVERALL = 44;
const TICK = 4;
type Axis = 'x' | 'y';
interface Props {
  elements: Element[];
  view: PlanView;
}
/** Room by room along the north and west faces, then the overall size outside that. */
export function PlanDimensions({ elements, view }: Props): ReactElement | null {
  const rooms = elements.filter((e): boolean => e.kind === 'room').map(roomBounds);
  if (!rooms.length) return null;
  const { minX, minY } = planBounds(elements);
  const corner = toScreen(view, { x: minX, y: minY });
  return (
    <g className="plan-dimensions">
      {(['x', 'y'] as const).map((axis) => {
        const marks = faceChain(rooms, axis);
        const ends = [marks[0] ?? 0, marks.at(-1) ?? 0];
        const face = axis === 'x' ? corner.y : corner.x;
        const split = marks.length > 2 && isDetailed(view);
        return (
          <g key={axis}>
            {split && <Chain axis={axis} marks={marks} at={face - CHAIN} view={view} />}
            <Chain
              axis={axis}
              marks={ends}
              at={face - (split ? OVERALL : CHAIN)}
              view={view}
              overall
            />
          </g>
        );
      })}
    </g>
  );
}
interface ChainProps {
  axis: Axis;
  /** Positions along the face, in metres. */
  marks: number[];
  /** Pixel position of the dimension line. */
  at: number;
  view: PlanView;
  overall?: boolean;
}
function Chain({ axis, marks, at, view, overall = false }: ChainProps): ReactElement {
  const preferences = usePreferences();
  const place = (m: number): number => toScreen(view, { x: m, y: m })[axis];
  const label = (metres: number): string => {
    const text = lengthLabel(metres, preferences);
    return overall ? text : text.replace(/ m$/, '');
  };
  return (
    <>
      <path className="halo" d={chainPath(axis, marks.map(place), at)} />
      <path className="string" d={chainPath(axis, marks.map(place), at)} />
      {marks.slice(1).map((end, i) => {
        const start = marks[i] ?? end;
        const text = label(end - start);
        if (place(end) - place(start) < text.length * 6.4 + 8) return null;
        const middle = (place(start) + place(end)) / 2;
        return (
          <text
            key={end}
            className={overall ? 'overall' : ''}
            transform={
              axis === 'x'
                ? `translate(${String(middle)} ${String(at - 5)})`
                : `translate(${String(at - 5)} ${String(middle)}) rotate(-90)`
            }
          >
            {text}
          </text>
        );
      })}
    </>
  );
}
/** One line with a slanted tick at every mark, the way drawings are dimensioned by hand. */
function chainPath(axis: Axis, marks: number[], at: number): string {
  const point = (along: number, across: number): string =>
    axis === 'x'
      ? `${String(along)} ${String(across)}`
      : `${String(across)} ${String(along)}`;
  const [first = 0, last = 0] = [marks[0], marks.at(-1)];
  const ticks = marks.map(
    (m): string => `M${point(m - TICK, at + TICK)}L${point(m + TICK, at - TICK)}`,
  );
  return `M${point(first, at)}L${point(last, at)}${ticks.join('')}`;
}
