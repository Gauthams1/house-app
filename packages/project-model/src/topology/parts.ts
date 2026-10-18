import type { ModelElement } from '../element-schema';
import { wallParts } from '../wall-parts';
import type { WallPart } from '../wall-parts';
export function explicitWallParts(wall: ModelElement, all: ModelElement[]): WallPart[] {
  const openings = all
    .filter((e) => e.opening?.hostWallId === wall.id)
    .map((e): ModelElement => ({
      ...e,
      opening: {
        ...requiredOpening(e),
        roomId: wall.id,
        wall: 'north',
        destinationId: undefined,
      },
    }));
  return wallParts(wall, 'north', [wall, ...openings]);
}
export function wallFaceFinishes(
  wall: ModelElement,
  all: ModelElement[],
): [string, string] {
  const positive = all.find(
    (e) => e.wallBindings?.north === wall.id || e.wallBindings?.east === wall.id,
  );
  const negative = all.find(
    (e) => e.wallBindings?.south === wall.id || e.wallBindings?.west === wall.id,
  );
  return [
    interior(positive, wall.finishes?.interior),
    interior(negative, wall.finishes?.exterior ?? 'brick'),
  ];
}

function interior(e: ModelElement | undefined, fallback: string | undefined): string {
  return e?.finishes?.interior ?? fallback ?? 'plaster';
}
function requiredOpening(e: ModelElement): NonNullable<ModelElement['opening']> {
  if (!e.opening) throw new Error('Opening missing');
  return e.opening;
}
