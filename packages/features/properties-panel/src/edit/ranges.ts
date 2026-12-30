import type { Element } from '@house/editor-state';
import { wallOpenings } from '@house/project-model';
import { positionRange, sizeRange } from './footprint-ranges';
import type { Surroundings } from './footprint-ranges';
import { LEAST, range } from '@house/editor-react';
import type { Range } from '@house/editor-react';
import { carrierLength, hostOf, wallDefaults } from './measures';
import type { MeasureId } from './measures';
type Ranges = Partial<Record<MeasureId, Range>>;
/** Nobody gets through a narrower door. */
const LEAST_DOOR = 0.4;
/** A door that is narrower already may stay so. Windows can be slits. */
function leastWidth(e: Element): number {
  return e.kind === 'door' ? Math.min(LEAST_DOOR, e.width) : LEAST;
}
/** Along a wall and up it; growing stops at the next door or window. */
function openingRanges(e: Element, elements: Element[]): Ranges {
  const { opening } = e;
  const host = hostOf(e, elements);
  if (!opening || !host) return {};
  const { offset, height, sill = 0 } = opening;
  const length = carrierLength(e, elements);
  const under = (host.height ?? wallDefaults.height) - LEAST;
  const next = wallOpenings(host, opening.wall, elements)
    .filter((o): boolean => o.id !== e.id && o.offset >= offset)
    .map((o): number => o.offset);
  const along = range('On this wall it can be', 0, length - e.width);
  return {
    width: range(
      'This wall has room for',
      leastWidth(e),
      Math.min(length, ...next) - offset,
    ),
    depth: range('Enter', LEAST, 20),
    offset: along,
    remaining: along,
    openingHeight: range('Under this wall height it can be', LEAST, under - sill),
    sill: range('With this opening height it can be', 0, under - height),
  };
}
/** Walls end above the doors and windows in them. */
function wallHeightRange(room: Element, elements: Element[]): Range {
  const top = elements.reduce(
    (reach, { opening }): number =>
      opening?.roomId === room.id
        ? Math.max(reach, opening.height + (opening.sill ?? 0) + LEAST)
        : reach,
    0,
  );
  return top
    ? range('Above its doors and windows it can be', top, 10)
    : range('Enter', LEAST, 10);
}
/** What can be entered for a number. The rules are those of the model. */
export function rangeOf(id: MeasureId, e: Element, around: Surroundings): Range {
  const ranges: Record<MeasureId, () => Range> = {
    width: () => sizeRange(e, 'width', around),
    depth: () => sizeRange(e, 'depth', around),
    x: () => positionRange(e, 'x', around),
    y: () => positionRange(e, 'y', around),
    rotation: () => range('Enter', -360, 360),
    thickness: () => range('Enter', LEAST, 10),
    elevation: () => range('Enter', -20, 30),
    landing: () => range('Enter', 0, 5),
    wallThickness: () => range('A wall can be', 0.08, 1),
    wallHeight: () => wallHeightRange(e, around.elements),
    openingHeight: () => range('Enter', LEAST, 10),
    sill: () => range('Enter', 0, 10),
    offset: () => range('Enter', 0, 20),
    remaining: () => range('Enter', 0, 20),
  };
  return openingRanges(e, around.elements)[id] ?? ranges[id]();
}
