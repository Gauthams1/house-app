import type { ReactElement } from 'react';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import type { PlanView } from '../plan-camera';
import { floorFinish } from '../shapes/floor-finish';
import { labelsClearOf, ROW } from './floor-labels';
import type { KeyEntry } from './floor-labels';
import { LINE } from './room-label';
import type { RoomLabel } from './room-label';
interface Props {
  elements: Element[];
  view: PlanView;
  selected?: string;
  /** Boxes in pixels that names must not cover. */
  avoid?: Box[] | undefined;
}
/** Room names stand on clear floor. A room too full for its name shows a mark and a key. */
export function PlanRoomLabels({
  elements,
  view,
  selected,
  avoid = [],
}: Props): ReactElement {
  const preferences = usePreferences();
  const { rooms, key } = labelsClearOf({ elements, view, preferences }, avoid);
  return (
    <g className="plan-labels">
      {rooms.map((label) => (
        <g key={label.id} className={`on-${under(label.id, elements, selected)}`}>
          <RoomName label={label} />
        </g>
      ))}
      {key.length > 0 && <RoomKey entries={key} />}
    </g>
  );
}
/** What lies behind a name; the edge around its letters takes that colour. */
function under(id: string, elements: Element[], selected: string | undefined): string {
  if (id === selected) return 'live';
  return floorFinish(elements.find((e): boolean => e.id === id)?.material ?? '');
}
function RoomName({ label }: { label: RoomLabel }): ReactElement {
  const { x, y, lines, area, mark } = label;
  const count = lines.length + (area ? 1 : 0);
  const baseline = (row: number): number => y + (row - count / 2) * LINE + LINE * 0.76;
  return (
    <>
      {lines.map((line, i) => (
        <text key={i} className={mark ? 'mark' : 'name'} x={x} y={baseline(i)}>
          {line}
        </text>
      ))}
      {area && (
        <text x={x} y={baseline(lines.length)}>
          {area}
        </text>
      )}
    </>
  );
}
function RoomKey({ entries }: { entries: KeyEntry[] }): ReactElement {
  return (
    <g className="key">
      {entries.map(({ id, text, x, y, right }) => (
        <g key={id} transform={`translate(${String(x)} ${String(y)})`}>
          <rect x={-5} width={right - x} height={ROW} />
          <text y={12.5}>
            <tspan className="mark">{id}</tspan>
            <tspan dx={6}>{text}</tspan>
          </text>
        </g>
      ))}
    </g>
  );
}
