import type { ModelElement, Wall } from './element-schema';
import { wallLength } from './spatial-geometry';
import { wallOpenings } from './opening-intervals';
export interface WallPart {
  wall: Wall;
  oppositeFinish?: string | undefined;
  thickness?: number | undefined;
  start: number;
  length: number;
  bottom: number;
  height: number;
}
export function wallParts(
  room: ModelElement,
  wall: Wall,
  all: ModelElement[],
): WallPart[] {
  const height = room.height ?? 2.8;
  const length = wallLength(room, wall);
  const openings = wallOpenings(room, wall, all).filter(
    (o): boolean => o.offset >= 0 && o.offset + o.width <= length + 1e-6,
  );
  const spans = [...openings, { offset: length, width: 0, height, sill: 0, id: 'end' }];
  return spans.flatMap((o, index): WallPart[] => {
    const previous = spans[index - 1];
    const start = previous ? previous.offset + previous.width : 0;
    const gap = o.offset - start;
    return [
      ...(gap > 1e-6 ? [{ wall, start, length: gap, bottom: 0, height }] : []),
      ...openingFill(o, wall, height),
    ];
  });
}

function openingFill(
  o: { offset: number; width: number; height: number; sill?: number | undefined },
  wall: Wall,
  height: number,
): WallPart[] {
  if (o.width <= 0) return [];
  const sill = o.sill ?? 0;
  const head = o.height + sill;
  return [
    ...(sill > 0
      ? [{ wall, start: o.offset, length: o.width, bottom: 0, height: sill }]
      : []),
    ...(head < height
      ? [{ wall, start: o.offset, length: o.width, bottom: head, height: height - head }]
      : []),
  ];
}
