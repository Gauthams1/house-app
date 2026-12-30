import {
  footprintFits,
  isExplicitWall,
  objectBox,
  plotOverflow,
  roomBounds,
  roomCollisions,
  wallEnds,
  wallLength,
  wallOpenings,
} from '@house/project-model';
import type { Building } from '@house/project-model';
import type { LengthFormat } from '../element-validity';
import type { Element } from '../workspace-data';
import { roomSide } from './part-defaults';
import type { Piece, Place } from './piece';
import { pieceElement } from './piece-element';
const EPSILON = 1e-6;
export const REFUSED = 'It cannot be set down here.';
const metres: LengthFormat = (n) => `${n.toFixed(2)} m`;
export interface PiecePreview {
  /** What would be added, or undefined when there is nothing it could belong to. */
  element: Element | undefined;
  /** Why it cannot be set down here; empty when it can. */
  problem: string;
}
type Check = (place: Place, element: Element, format: LengthFormat) => string;
/** The same answer the command gives, without changing anything. Made for every pointer move. */
export function previewPiece(
  place: Place,
  piece: Piece,
  format: LengthFormat = metres,
): PiecePreview {
  const element = pieceElement(place, piece);
  const problem = element
    ? checks[piece.kind](place, element, format)
    : noPlaceReason(piece.kind);
  return { element, problem };
}
/** Why a piece finds no place at all on this floor. */
export function noPlaceReason(kind: string): string {
  return kind === 'door' || kind === 'window'
    ? `No wall here is long enough for a ${kind}.`
    : REFUSED;
}
const checks: Record<Piece['kind'], Check> = {
  room: roomProblem,
  door: openingProblem,
  window: openingProblem,
  stair: linkProblem,
  ramp: linkProblem,
  part: partProblem,
  void: voidProblem,
  object: plotProblem,
};
function plotProblem({ building }: Place, e: Element): string {
  if (!building || plotOverflow(objectBox(e), building.plot) <= EPSILON) return '';
  return 'This is outside the plot. Move it inside.';
}
function roomProblem(place: Place, e: Element, format: LengthFormat): string {
  const { building, elements } = place;
  if (Math.min(e.width, e.depth) < roomSide.min - EPSILON)
    return `A room needs at least ${format(roomSide.min)} each way.`;
  if (Math.max(e.width, e.depth) > roomSide.max + EPSILON)
    return `A room can be at most ${format(roomSide.max)} each way.`;
  const outside = plotProblem(place, e);
  if (outside) return outside;
  if (building && !footprintFits(withRoom(building, e)))
    return 'The house must stay inside the setbacks. Move it inside.';
  // Rooms with walls of their own share them, so they may touch but not overlap.
  const bound = elements.filter((r): boolean => !!r.wallBindings);
  return bound.some((r): boolean => roomCollisions([r, e]).length > 0)
    ? 'Rooms cannot overlap here. Move it beside the other one.'
    : '';
}
/** The house grows with a room that is drawn beside it. */
export function withRoom(building: Building, room: Element): Building {
  const { footprint: f } = building;
  const box = roomBounds(room);
  const [x, y] = [Math.min(f.x, box.x), Math.min(f.y, box.y)];
  const width = Math.max(f.x + f.width, box.right) - x;
  const depth = Math.max(f.y + f.depth, box.bottom) - y;
  return { ...building, footprint: { ...f, x, y, width, depth } };
}
function openingProblem({ elements }: Place, e: Element): string {
  const host = elements.find((r): boolean => r.id === e.opening?.roomId);
  if (!e.opening || !host) return '';
  const { wall, offset } = e.opening;
  if (e.width > wallLength(host, wall) + EPSILON)
    return noPlaceReason(e.kind === 'door' ? 'door' : 'window');
  const taken = wallOpenings(host, wall, elements).find(
    (o): boolean =>
      offset < o.offset + o.width - EPSILON && offset + e.width > o.offset + EPSILON,
  );
  if (!taken) return '';
  const { kind = 'door' } = elements.find((o): boolean => o.id === taken.id) ?? {};
  return `A ${kind} is already here. Move along the wall.`;
}
function linkProblem(place: Place, e: Element): string {
  const levels = [...(place.building?.levels ?? [])].sort(
    (a, b): number => a.elevation - b.elevation,
  );
  if (levels.length < 2) return 'Add another floor first, so it can lead somewhere.';
  const at = (id = ''): number => levels.findIndex((l): boolean => l.id === id);
  if (Math.abs(at(e.circulation?.from) - at(e.circulation?.to)) !== 1)
    return 'It can only lead to the next floor up or down.';
  return plotProblem(place, e);
}
function partProblem(place: Place, e: Element): string {
  if (!place.building) return 'Set up the plot and floors first.';
  const outside = plotProblem(place, e);
  if (outside || !isExplicitWall(e)) return outside;
  const clash = place.elements.some(
    (w): boolean => isExplicitWall(w) && w.levelId === e.levelId && sameLine(w, e),
  );
  return clash ? 'A wall is already here. Move it along.' : '';
}
/** Two walls on one line may meet end to end, but not run through each other. */
function sameLine(a: Element, b: Element): boolean {
  const [p, q] = wallEnds(a);
  const [r, s] = wallEnds(b);
  const flat = Math.abs(p.y - q.y) < EPSILON;
  if (flat !== Math.abs(r.y - s.y) < EPSILON) return false;
  const [along, across] = flat ? (['x', 'y'] as const) : (['y', 'x'] as const);
  return (
    Math.abs(p[across] - r[across]) < EPSILON &&
    Math.min(Math.max(p[along], q[along]), Math.max(r[along], s[along])) -
      Math.max(Math.min(p[along], q[along]), Math.min(r[along], s[along])) >
      EPSILON
  );
}
function voidProblem({ elements }: Place, e: Element): string {
  const host = elements.find((r): boolean => r.id === e.roomId);
  if (!host) return 'Select a room to cut a void in its floor.';
  if (elements.some((v): boolean => v.kind === 'void' && v.roomId === host.id))
    return `${host.name} already has a floor void.`;
  const [box, room] = [roomBounds(e), roomBounds(host)];
  const inside =
    box.x > room.x &&
    box.y > room.y &&
    box.right < room.right &&
    box.bottom < room.bottom;
  return inside ? '' : 'The void must lie inside the room. Move it inside.';
}
