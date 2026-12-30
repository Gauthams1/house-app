import { roomBounds } from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
import { clearFloor, nearestSpot, overlaps, without } from '../geometry/clear-floor';
import type { ClearFloor, Size } from '../geometry/clear-floor';
import { pixelsPerMetre, toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
export const NAME_SIZE = 12;
export const AREA_SIZE = 11;
export const LINE = 14;
/** Average letter width as a share of the font size, with a little to spare. */
const LETTER = 0.55;
const GAP = 2;
interface Words {
  lines: string[];
  area?: string | undefined;
}
export interface RoomLabel extends Words {
  id: string;
  /** Centre of the text block, in pixels. */
  x: number;
  y: number;
  /** The name did not fit: the drawing shows the room's mark, and the key explains it. */
  mark: boolean;
}
export interface Surroundings {
  elements: Element[];
  view: PlanView;
  /** Boxes in pixels that the text must leave free. */
  avoid?: Box[];
}
/** Tries the full label first and drops detail until it fits on clear floor. */
export function roomLabel(
  room: Element,
  area: string,
  around: Surroundings,
): RoomLabel | undefined {
  const { view } = around;
  const space = spaceIn(room, around);
  const named = choices(room.name, area).flatMap((words) => {
    const at = findSpot(words, space);
    return at ? [{ ...words, at }] : [];
  })[0];
  const mark = { lines: [room.id], at: markSpot(room, space) };
  const { at, ...words } = named ?? mark;
  return at && { id: room.id, ...words, ...toScreen(view, at), mark: !named };
}
/** Space on screen that a label takes. */
export function labelBox({ x, y, ...words }: RoomLabel): Box {
  const { width, height } = textSize(words);
  return {
    x: x - width / 2,
    y: y - height / 2,
    right: x + width / 2,
    bottom: y + height / 2,
  };
}
interface Space {
  bounds: Box;
  floor: ClearFloor;
  /** Boxes that must stay free, in metres. */
  taken: Box[];
  /** Pixels per metre. */
  scale: number;
}
function spaceIn(room: Element, { elements, view, avoid = [] }: Surroundings): Space {
  const scale = pixelsPerMetre(view);
  const bounds = roomBounds(room);
  const { x, y } = toScreen(view, { x: 0, y: 0 });
  const taken = avoid
    .map((b): Box => ({
      x: (b.x - x) / scale,
      y: (b.y - y) / scale,
      right: (b.right - x) / scale,
      bottom: (b.bottom - y) / scale,
    }))
    .filter((b): boolean => overlaps(b, bounds));
  const { open, furnished } = clearFloor(room, elements);
  const floor = { open: without(open, taken), furnished: without(furnished, taken) };
  return { bounds, floor, taken, scale };
}
/** A bare name may cross the thin arc of a door; anything longer may not. */
function findSpot(words: Words, { bounds, floor, scale }: Space): Point | undefined {
  const size = textSize(words);
  const text = { width: size.width / scale, height: size.height / scale };
  return (
    nearestSpot(bounds, floor.open, text) ??
    (words.area ? undefined : nearestSpot(bounds, floor.furnished, text))
  );
}
/** A mark may touch furniture, but the room has to be clearly wider than the mark. */
function markSpot(room: Element, space: Space): Point | undefined {
  const { bounds, scale, taken } = space;
  const words = { lines: [room.id] };
  const least = Math.min(bounds.right - bounds.x, bounds.bottom - bounds.y) * scale;
  if (least < textSize(words).width * 1.4) return undefined;
  const { width, height } = textSize(words);
  const text = { width: width / scale, height: height / scale };
  return findSpot(words, space) ?? nearestSpot(bounds, without([bounds], taken), text);
}
function choices(name: string, area: string): Words[] {
  const [two, three] = [split(name, 2), split(name, 3)];
  return [
    { lines: [name], area },
    { lines: two, area },
    { lines: [name] },
    { lines: two },
    { lines: three },
  ];
}
export function textSize({ lines, area = '' }: Words): Size {
  const longest = Math.max(...lines.map((l): number => l.length)) * NAME_SIZE;
  return {
    width: Math.max(longest, area.length * AREA_SIZE) * LETTER + GAP * 2,
    height: (lines.length + (area ? 1 : 0)) * LINE + GAP * 2,
  };
}
/** Breaks a name into at most `count` lines, as even as its words allow. */
export function split(name: string, count: number): string[] {
  // A slash or dash stays with the word before it.
  const words = name.split(/ (?![/–-] )/);
  if (count < 2 || words.length < 2) return [name];
  const longest = (lines: string[]): number => Math.max(...lines.map((l) => l.length));
  return words
    .slice(1)
    .map((_, i): string[] => [
      words.slice(0, i + 1).join(' '),
      ...split(words.slice(i + 1).join(' '), count - 1),
    ])
    .reduce((best, lines) => (longest(lines) < longest(best) ? lines : best));
}
