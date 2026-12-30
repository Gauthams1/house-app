import { lengthLabel, unitFactor } from '@house/editor-react';
import type { Preferences } from '@house/editor-state';
import type { Box } from '@house/project-model';
import type { Point } from '@house/scene';
import { NORTH_ARROW } from '../annotations/DrawingAids';
import { CUT_HEIGHT } from '../geometry/wall-runs';
import { drawn, words } from './ink';
import { setText, textWidth } from './letters';
import { BLACK } from './pens';
import type { Pens } from './pens';
import { boxPath, mm, onPaper, placePath } from './placement';
import type { Placement } from './placement';
import type { RoomEntry } from './room-names';
import { LETTERING, PAD } from './title-block';
const { small, title, value } = LETTERING;
/** Radius of the ring around the north arrow. */
const RING = 7;
const ROW = 3.9;
/** Space for a scale bar with a line of its own. */
const WIDE = 50;
export interface StripNotes {
  office: string;
  /** Degrees that north is turned from the top of the sheet. */
  north: number;
  paper: Placement;
  preferences: Preferences;
  rooms: RoomEntry[];
}
/** The office, north, a scale bar, the rooms, and how the drawing is made. */
export function stripNotes(notes: StripNotes, strip: Box, pens: Pens): string[] {
  const { office, preferences, north, rooms } = notes;
  const [x, right] = [strip.x + PAD, strip.right - PAD];
  const name = officeName(office, { ...strip, x, right });
  const ring = { x: x + RING, y: name.bottom + RING + 6.5 };
  const bar = barBox(ring, right);
  const remarks = remarksOf(preferences);
  const last = strip.bottom - 3.4 - (remarks.length - 1) * ROW;
  const line = `M${mm(strip.x)} ${mm(name.bottom)}L${mm(strip.right)} ${mm(name.bottom)}`;
  return [
    ...name.marks,
    drawn(line, { pen: pens.fine }),
    northArrow(ring, north, pens),
    scaleBar(bar, notes, pens),
    ...roomRows(rooms, { x, y: bar.bottom + 7.4, right, bottom: last - ROW - 2 }),
    ...remarks.map((text, i) => words(text, { x, y: last + i * ROW, size: small })),
  ];
}
/** Below the north arrow, or beside it in the lower and narrower strip of an A4 sheet. */
function barBox(ring: Point, right: number): Box {
  const [left, foot] = [ring.x - RING, ring.y + RING];
  if (right - left > WIDE) return { x: left, y: foot + 9.5, right, bottom: foot + 11.1 };
  return { x: ring.x + RING + 4.5, y: foot - 1.6, right, bottom: foot };
}
/** The name in the head of the strip. `bottom` is where the line under it stands. */
export function officeName(
  office: string,
  { x, y, right }: Box,
): { marks: string[]; bottom: number } {
  const space = { width: right - x, lines: 3, sizes: [title, value, small], bold: true };
  const { lines, size } = setText(office, space);
  const row = size * 1.2;
  return {
    marks: lines.map((text, i) =>
      words(text, { x, y: y + 2 + (i + 1) * row, size, bold: true }),
    ),
    bottom: y + 4 + lines.length * row,
  };
}
function remarksOf(preferences: Preferences): string[] {
  const unit = { m: 'metres', mm: 'millimetres', ft: 'feet' }[preferences.units];
  return [
    `Dimensions in ${unit},`,
    'to the middle of the walls.',
    `Cut ${lengthLabel(CUT_HEIGHT, preferences)} above the floor.`,
  ];
}
function northArrow({ x, y }: Point, north: number, pens: Pens): string {
  const r = String(RING);
  const half = (to: number): string => `A${r} ${r} 0 0 1 ${mm(to)} ${mm(y)}`;
  const ring = `M${mm(x - RING)} ${mm(y)}${half(x + RING)}${half(x - RING)}z`;
  // The arrow of the screen plan is 20 units long; here it fills the ring.
  const arrow = placePath(NORTH_ARROW, { x, y, angle: north, scale: RING * 3.4 });
  const tip = onPaper({ x, y, angle: north, scale: 1 }, { x: 0, y: -RING - 2 });
  const letter = { x: tip.x, y: tip.y + 1.2, size: value, bold: true };
  return [
    drawn(ring, { pen: pens.fine }),
    drawn(arrow, { fill: BLACK }),
    words('N', { ...letter, anchor: 'middle' }),
  ].join('');
}
const lengths = [500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2];
/** Black and white fields of round lengths, so a copy at any size can still be measured. */
function scaleBar(bar: Box, { paper, preferences }: StripNotes, pens: Pens): string {
  const { units } = preferences;
  const perUnit = paper.scale / (units === 'ft' ? unitFactor('ft') : 1);
  // The figure at the end stands on both sides of it.
  const longest = bar.right - bar.x - 2;
  const total = lengths.find((l) => l * perUnit <= longest) ?? 0.1;
  const count = String(total).includes('2') ? 4 : 5;
  const step = (total * perUnit) / count;
  const fields = Array.from({ length: count }, (_, i): string => {
    const x = bar.x + i * step;
    return boxPath({ ...bar, x, right: x + step });
  });
  const end = units === 'mm' ? `${String(total * 1000)} mm` : `${String(total)} ${units}`;
  const label = { y: bar.y - 1.2, size: small };
  return [
    drawn(fields.join(''), { pen: pens.fine }),
    drawn(fields.filter((_, i) => i % 2 === 0).join(''), { fill: BLACK }),
    words('0', { x: bar.x, ...label }),
    words(end, { x: bar.x + total * perUnit, ...label, anchor: 'middle' }),
  ].join('');
}
/** Every room with its area. Without space for all, those the drawing says less about. */
function roomRows(all: RoomEntry[], space: Box): string[] {
  const rows = Math.floor((space.bottom - space.y) / ROW);
  const needed = all.length > rows ? all.filter((r) => !r.complete) : all;
  const shown = needed.length > rows ? mostNeeded(needed, rows - 1) : needed;
  const marks = shown.map(({ mark }) => (mark ? textWidth(mark, small, true) + 2 : 0));
  const names = space.x + Math.max(0, ...marks);
  const rest = needed.length - shown.length;
  const more = { x: space.x, y: space.y + shown.length * ROW, size: small };
  return [
    ...shown.flatMap((room, i) =>
      roomRow(room, { ...space, y: space.y + i * ROW }, names),
    ),
    ...(rest && rows > 0 ? [words(`and ${String(rest)} more rooms`, more)] : []),
  ];
}
/** A mark says nothing without its room, so these come before rooms that show a name. */
function mostNeeded(rooms: RoomEntry[], count: number): RoomEntry[] {
  const [marked, named] = [rooms.filter((r) => r.mark), rooms.filter((r) => !r.mark)];
  const first = [...marked, ...named].slice(0, Math.max(0, count));
  return rooms.filter((r) => first.includes(r));
}
function roomRow({ mark = '', name, area }: RoomEntry, row: Box, from: number): string[] {
  const { x, y, right } = row;
  const width = right - from - textWidth(area, small) - 1.5;
  const [line = ''] = setText(name, { width, lines: 1, sizes: [small] }).lines;
  return [
    ...(mark ? [words(mark, { x, y, size: small, bold: true })] : []),
    words(line, { x: from, y, size: small }),
    words(area, { x: right, y, size: small, anchor: 'end' }),
  ];
}
