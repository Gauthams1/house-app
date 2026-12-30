import type { Element, LengthFormat } from '@house/editor-state';
import {
  draggedElement,
  openingDestination,
  wallLength,
  wallOpenings,
} from '@house/project-model';
import type { Opening, Wall } from '@house/project-model';
import { LEAST } from '@house/editor-react';
import { wallDefaults } from '../edit/measures';
interface Stretch {
  offset: number;
  width: number;
}
/** The free place on a wall that is nearest to `wanted`; undefined when it is full. */
export function freeOffset(
  length: number,
  { offset: wanted, width }: Stretch,
  taken: Stretch[],
): number | undefined {
  const last = length - width;
  const clear = (at: number): boolean =>
    at >= 0 &&
    at <= last + 1e-6 &&
    taken.every((o) => at + width <= o.offset + 1e-6 || at >= o.offset + o.width - 1e-6);
  const beside = taken.flatMap((o) => [o.offset - width, o.offset + o.width]);
  return [Math.max(0, Math.min(wanted, last)), ...beside]
    .filter(clear)
    .sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0];
}
const standard: Omit<Opening, 'roomId'> = {
  wall: 'north',
  offset: 0,
  height: 2.1,
  hinge: 'left',
  swing: 'in',
};
export interface Place {
  roomId: string;
  /** Left out, the wall nearest to the door or window is taken. */
  wall?: Wall;
}
/** Hangs a door or window in a wall, as near as possible to where it is now. */
export function hungOn(
  e: Element,
  place: Place,
  all: Element[],
  format: LengthFormat,
): Element | string {
  const host = all.find((r): boolean => r.id === place.roomId && r.kind === 'room');
  if (!host) return 'Choose a room.';
  const { wall, ...wanted } = wantedPlace(e, place, all);
  const length = wallLength(host, wall);
  if (length < e.width)
    return `That wall is ${format(length)} long, shorter than this ${e.kind}. Make it narrower first.`;
  const span = { wall, offset: wanted.offset, width: e.width };
  const taken = wallOpenings(host, wall, all).filter((o): boolean => o.id !== e.id);
  const offset = freeOffset(length, span, taken);
  if (offset === undefined) return `That wall has no free space for this ${e.kind}.`;
  return {
    ...e,
    opening: {
      ...wanted,
      wall,
      offset,
      height: headUnder(host, wanted),
      hostWallId: host.wallBindings?.[wall],
      destinationId:
        e.kind === 'door'
          ? openingDestination(host, { ...span, offset }, all)
          : undefined,
    },
  };
}
function wantedPlace(e: Element, { roomId, wall }: Place, all: Element[]): Opening {
  const before = { ...standard, ...e.opening, roomId };
  if (wall) return { ...before, wall };
  return draggedElement({ ...e, opening: before }, e, all).opening ?? before;
}
/** The opening height, lowered when the walls of the room are too low for it. */
function headUnder(
  host: Element,
  { height, sill = 0 }: Pick<Opening, 'height' | 'sill'>,
): number {
  const free = (host.height ?? wallDefaults.height) - sill - LEAST;
  return Math.max(LEAST, Math.min(height, free));
}
