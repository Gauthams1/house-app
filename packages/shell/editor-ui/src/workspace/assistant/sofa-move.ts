import { assetCatalog } from '@house/editor-state';
import type { Element, Preferences } from '@house/editor-state';
import {
  drawnCorner,
  localPoint,
  movedTo,
  objectBox,
  roomOf,
  swingDirection,
  worldPoint,
} from '@house/project-model';
import type { Box, Point } from '@house/project-model';
import type { House } from '../inspection/house-issues';
/** A seat that could stand somewhere else in its room. Nothing has changed yet. */
export interface SofaMove {
  before: Element;
  after: Element;
  room: string;
  piece: 'sofa' | 'seat';
}
export interface MovedValue {
  label: string;
  /** Metres. */
  before: number;
  after: number;
}
const STEP = 0.5;
/** Right, left, down and up on the plan. The first side with free space is taken. */
const sides: Point[] = [
  { x: STEP, y: 0 },
  { x: -STEP, y: 0 },
  { x: 0, y: STEP },
  { x: 0, y: -STEP },
];
const seats = [/sofa|couch|settee/i, /chair|stool|\bbench|\bseat/i];
const libraryNames = new Map(assetCatalog.map(({ id, name }) => [id, name]));
/** 0 for a sofa, 1 for another seat and −1 for everything else. */
function seatRank(e: Element): number {
  if (e.kind !== 'furniture') return -1;
  // The library knows what it is, whatever name someone gave it.
  const name = libraryNames.get(e.assetId ?? '') ?? e.name;
  return seats.findIndex((seat) => seat.test(name));
}
function around(points: Point[]): Box {
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)];
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}
const corners = ({ x, y, right, bottom }: Box): Point[] => [
  { x, y },
  { x: right, y },
  { x: right, y: bottom },
  { x, y: bottom },
];
/** Area that two boxes have in common, in m². */
function shared(a: Box, b: Box): number {
  const width = Math.min(a.right, b.right) - Math.max(a.x, b.x);
  const depth = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
  return Math.max(0, width) * Math.max(0, depth);
}
/** The floor that a door passes over. */
function sweep(door: Element): Box {
  const reach = swingDirection(door.opening) * door.width;
  const area = { x: 0, y: 0, right: reach, bottom: door.width };
  return around(corners(area).map((point) => worldPoint(door, point)));
}
/** How far it reaches into the walls of its room. Half of a wall stands in the room. */
function intoWalls(box: Box, room: Element): number {
  const wall = (room.finishes?.thickness ?? 0.2) / 2;
  const inside = around(corners(box).map((point) => localPoint(room, point)));
  const gaps = [
    inside.x,
    inside.y,
    room.width - inside.right,
    room.depth - inside.bottom,
  ];
  return gaps.reduce((sum, gap) => sum + Math.max(0, wall - gap), 0);
}
const standsThere = (e: Element): boolean =>
  ['furniture', 'stair', 'ramp', 'void'].includes(e.kind) ||
  e.architecture?.type === 'column';
/** Free means no worse than before: some seats already stand in front of a door. */
function freeSide(seat: Element, room: Element, floor: Element[]): Element | undefined {
  const was = objectBox(seat);
  const things = floor.filter((e) => e.id !== seat.id && standsThere(e)).map(objectBox);
  const doors = floor.filter((e) => e.kind === 'door').map(sweep);
  const corner = drawnCorner(seat);
  return sides
    .map(({ x, y }) => movedTo(seat, { x: corner.x + x, y: corner.y + y }, floor))
    .find((next) => {
      const is = objectBox(next);
      return (
        intoWalls(is, room) <= intoWalls(was, room) + 1e-6 &&
        things.every((thing) => shared(is, thing) <= shared(was, thing) + 0.01) &&
        doors.every((door) => !shared(is, door) || shared(was, door) > 0)
      );
    });
}
function moveOn(floor: Element[]): SofaMove | undefined {
  const rooms = floor.filter((e) => e.kind === 'room');
  const ranked = floor
    .map((e) => ({ e, rank: seatRank(e) }))
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank);
  for (const { e, rank } of ranked) {
    const room = roomOf(e, rooms);
    const after = room && freeSide(e, room, floor);
    if (after)
      return { before: e, after, room: room.name, piece: rank ? 'seat' : 'sofa' };
  }
  return undefined;
}
/** Moves the first sofa, or another seat, by 0.50 m. The open floor comes first. */
export function sofaMove(
  { elements, building }: House,
  openFloor: string,
): SofaMove | undefined {
  if (!building) return moveOn(elements);
  const others = building.levels.map(({ id }) => id).filter((id) => id !== openFloor);
  for (const floor of [openFloor, ...others]) {
    const move = moveOn(elements.filter((e) => (e.levelId ?? 'G') === floor));
    if (move) return move;
  }
  return undefined;
}
/** What the move changes, as the fields of the Selection panel name it. */
export function movedValues({ before, after }: SofaMove): MovedValue[] {
  const [from, to] = [drawnCorner(before), drawnCorner(after)];
  return [
    { label: 'X position', before: from.x, after: to.x },
    { label: 'Y position', before: from.y, after: to.y },
  ].filter((value) => Math.abs(value.before - value.after) > 0.005);
}
/** Half a metre does not show in whole metres. */
export function moveFormat(preferences: Preferences): Preferences {
  const whole = preferences.units === 'm' && preferences.precision === '0';
  return whole ? { ...preferences, precision: '1' } : preferences;
}
