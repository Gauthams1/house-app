import { areaLabel } from '@house/editor-react';
import type { Element, Preferences } from '@house/editor-state';
import type { Box } from '@house/project-model';
import {
  AREA_SIZE,
  LINE,
  NAME_SIZE,
  roomLabel,
  textSize,
} from '../annotations/room-label';
import type { RoomLabel } from '../annotations/room-label';
import type { PlanView } from '../plan-camera';
import { SMALL } from './dimensions';
import { blank, words } from './ink';
import { textWidth } from './letters';
import type { Placement } from './placement';
/** Names have the size of the screen plan's, where one pixel is this many millimetres. */
const PIXEL = 0.24;
export interface RoomEntry {
  /** Stands in the drawing instead of the name, when the room is too small for it. */
  mark?: string | undefined;
  name: string;
  area: string;
  /** The drawing says it all: name and area. */
  complete: boolean;
}
export interface RoomNames {
  marks: string[];
  /** Ground they stand on, in millimetres. */
  boxes: Box[];
  /** All rooms with their areas, for the strip. */
  rooms: RoomEntry[];
}
export function roomNames(
  elements: Element[],
  paper: Placement,
  preferences: Preferences,
): RoomNames {
  if (!preferences.showLabels) return { marks: [], boxes: [], rooms: [] };
  const area = (e: Element): string => areaLabel(e.width * e.depth, preferences);
  const view = screenOf(paper);
  const named = elements
    .filter((e): boolean => e.kind === 'room')
    .map((room) => ({ room, label: roomLabel(room, area(room), { elements, view }) }));
  const labels = named.flatMap(({ label }) => (label ? [placed(label, paper)] : []));
  return {
    marks: labels.map((l) => l.text),
    boxes: labels.map((l) => l.box),
    rooms: named.map(({ room, label }) => ({
      mark: label?.mark ? room.id : undefined,
      name: room.name,
      area: area(room),
      complete: Boolean(label?.area),
    })),
  };
}
/** A view of the plan whose pixels lie on the paper, so names find their place as usual. */
function screenOf(paper: Placement): PlanView {
  const pixels = paper.scale / PIXEL;
  return {
    size: { width: pixels, height: pixels },
    frame: { minX: 0, minY: 0, width: 1, depth: 1 },
    zoom: 1,
    pan: { x: 0, y: 0 },
    inset: 0,
  };
}
function placed(label: RoomLabel, paper: Placement): { text: string; box: Box } {
  const { lines, area } = label;
  const [x, y] = [paper.x + label.x * PIXEL, paper.y + label.y * PIXEL];
  const rows = [
    ...lines.map((text) => ({ text, size: NAME_SIZE, bold: true })),
    ...(area ? [{ text: area, size: AREA_SIZE, bold: false }] : []),
  ];
  const space = textSize(label).width * PIXEL;
  const set = rows.map(({ text, size, bold }) => {
    const wide = textWidth(text, size * PIXEL, bold);
    const fitted = Math.max(SMALL, size * PIXEL * Math.min(1, space / wide));
    return { text, bold, size: fitted, width: textWidth(text, fitted, bold) };
  });
  const [half, height] = [
    Math.max(...set.map((s) => s.width)) / 2 + 0.4,
    rows.length * LINE * PIXEL,
  ];
  const box = { x: x - half, y: y - height / 2, right: x + half, bottom: y + height / 2 };
  const baseline = (row: number): number => box.y + (row + 0.76) * LINE * PIXEL;
  const written = set.map(({ text, size, bold }, i) =>
    words(text, { x, y: baseline(i), size, bold, anchor: 'middle' }),
  );
  return { text: [blank(box), ...written].join(''), box };
}
