import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { areaLabel, usePreferences } from '@house/editor-react';
import { planBounds } from '../plan-bounds';
import { toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
import { floorFinish } from '../shapes/floor-finish';
import { LINE, roomLabel } from './room-label';
import type { RoomLabel } from './room-label';
interface Props {
  elements: Element[];
  view: PlanView;
  selected?: string;
}
/** Room names stand on clear floor. A room too full for its name shows a mark and a key. */
export function PlanRoomLabels({ elements, view, selected }: Props): ReactElement | null {
  const preferences = usePreferences();
  if (!preferences.showLabels) return null;
  const area = (e: Element): string => areaLabel(e.width * e.depth, preferences);
  const labels = elements
    .filter((e): boolean => e.kind === 'room')
    .map((room) => ({ room, label: roomLabel(room, elements, view, area(room)) }));
  const marked = labels.filter((l) => l.label?.mark).map((l) => l.room);
  return (
    <g className="plan-labels">
      {labels.map(
        ({ room, label }) =>
          label && (
            <g
              key={room.id}
              className={`on-${room.id === selected ? 'live' : floorFinish(room.material)}`}
            >
              <RoomName label={label} />
            </g>
          ),
      )}
      <RoomKey
        entries={marked.map((e) => ({ id: e.id, text: `${e.name}  ${area(e)}` }))}
        elements={elements}
        view={view}
      />
    </g>
  );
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
interface Entry {
  id: string;
  text: string;
}
const MOST_KEYS = 6;
const ROW = 17;
/** One line under the house. Far out, too many rooms are marks for a key to help. */
function RoomKey({
  entries,
  elements,
  view,
}: Props & { entries: Entry[] }): ReactElement | null {
  if (!entries.length || entries.length > MOST_KEYS) return null;
  const { minX, minY, width, depth } = planBounds(elements);
  const corner = toScreen(view, { x: minX, y: minY + depth });
  const right = toScreen(view, { x: minX + width, y: minY }).x;
  return (
    <g
      className="key"
      transform={`translate(${String(corner.x)} ${String(corner.y + 26)})`}
    >
      {placed(entries, right - corner.x).map(({ id, text, x, row, length }) => (
        <g key={id} transform={`translate(${String(x)} ${String(row * ROW)})`}>
          <rect x={-5} y={-12.5} width={length - 8} height={ROW} />
          <text>
            <tspan className="mark">{id}</tspan>
            <tspan dx={6}>{text}</tspan>
          </text>
        </g>
      ))}
    </g>
  );
}
interface Placed extends Entry {
  x: number;
  row: number;
  length: number;
}
/** Sets entries side by side and starts a new row when the house is too narrow. */
function placed(entries: Entry[], width: number): Placed[] {
  let [x, row] = [0, 0];
  return entries.map((entry) => {
    const length = (entry.id.length + entry.text.length) * 6.2 + 24;
    if (x > 0 && x + length > width) [x, row] = [0, row + 1];
    const at = { ...entry, x, row, length };
    x += length;
    return at;
  });
}
