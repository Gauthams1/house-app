import { rotatePoint, wallLength, wallOpenings, wallPoint } from '@house/project-model';
import type { Point } from '@house/project-model';
import type { Element } from '@house/editor-state';
/** The wall a door or window sits in. Openings are measured along it from its start. */
export interface OpeningWall {
  start: Point;
  /** Direction of the wall from there, one metre long. */
  along: Point;
  length: number;
  /** Stretches that other doors and windows take. */
  taken: { offset: number; width: number }[];
}
export function openingWall(e: Element, elements: Element[]): OpeningWall | undefined {
  const { roomId, wall: side, hostWallId } = e.opening ?? {};
  const wall = elements.find((w): boolean => w.id === hostWallId);
  if (wall)
    return {
      start: { x: wall.x, y: wall.y },
      along: rotatePoint({ x: 1, y: 0 }, wall.rotation),
      length: wall.width,
      taken: elements.flatMap((o) =>
        o.opening?.hostWallId === wall.id && o.id !== e.id
          ? [{ offset: o.opening.offset, width: o.width }]
          : [],
      ),
    };
  const room = elements.find((r): boolean => r.id === roomId);
  if (!room || !side) return undefined;
  return {
    start: wallPoint(room, side, 0),
    along: rotatePoint(
      side === 'north' || side === 'south' ? { x: 1, y: 0 } : { x: 0, y: 1 },
      room.rotation,
    ),
    length: wallLength(room, side),
    taken: wallOpenings(room, side, elements).filter((o): boolean => o.id !== e.id),
  };
}
