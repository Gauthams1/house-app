import { objectBox, elementCentre } from '@house/project-model';
import type { Element, LengthFormat } from '@house/editor-state';
import { roomUnder } from './piece-at';
import type { SnapFloor } from './snap-lines';
/** Longest sentence that the strip under the drawing has room for. */
const MOST = 60;
/**
 * A door is somewhere along a wall: `Dining, west wall, 0.40 m from the corner.` After that
 * the same in fewer words, for a narrow strip.
 */
export function openingSpots(
  { opening }: Element,
  { rooms }: SnapFloor,
  length: LengthFormat,
): string[] {
  if (!opening) return [];
  const room = rooms.find((r): boolean => r.id === opening.roomId);
  const [wall, from] = [`${opening.wall} wall`, length(opening.offset)];
  const start = wall.charAt(0).toUpperCase() + wall.slice(1);
  return [
    `${room?.name ?? 'House'}, ${wall}, ${from} from the corner.`,
    `${room?.name ?? 'House'}, ${wall}, ${from}`,
    `${start}, ${from} from the corner.`,
    `${start}, ${from}`,
  ].filter((sentence): boolean => sentence.length <= MOST);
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
