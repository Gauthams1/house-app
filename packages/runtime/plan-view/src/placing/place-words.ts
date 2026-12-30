import { objectBox, elementCentre } from '@house/project-model';
import type { Element, LengthFormat } from '@house/editor-state';
import { roomUnder } from './piece-at';
import type { SnapFloor } from './snap-lines';
const sides = { north: 'north', east: 'east', south: 'south', west: 'west' } as const;
/** A door is somewhere along a wall: `Dining, west wall, 0.40 m from the corner.` */
export function openingSpot(
  { opening }: Element,
  { rooms }: SnapFloor,
  length: LengthFormat,
): string {
  if (!opening) return '';
  const room = rooms.find((r): boolean => r.id === opening.roomId);
  const where = `${sides[opening.wall]} wall, ${length(opening.offset)} from the corner.`;
  const sentence = `${room?.name ?? 'House'}, ${where}`;
  return sentence.length <= 60
    ? sentence
    : where.charAt(0).toUpperCase() + where.slice(1);
}
/** Where a piece is, for someone who cannot see the drawing. */
export function spokenPlace(
  element: Element,
  floor: SnapFloor,
  length: LengthFormat,
): string {
  const box = objectBox(element);
  const room =
    element.kind === 'room' ? undefined : roomUnder(elementCentre(element), floor);
  if (!room)
    return `${length(box.x)} from the west and ${length(box.y)} from the north of the plot.`;
  const [x, y] = [box.x - room.x, box.y - room.y];
  return `${room.name}, ${length(x)} from the west wall and ${length(y)} from the north wall.`;
}
