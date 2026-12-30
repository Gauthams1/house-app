import type { Element } from '@house/editor-state';
import {
  localPoint,
  physicalWalls,
  wallParts,
  walls,
  worldPoint,
} from '@house/project-model';
import type { PhysicalWall, WallPart } from '@house/project-model';
export function ownedWallParts(room: Element, all: Element[]): WallPart[] {
  if (room.wallBindings) return [];
  if (!room.levelId || Math.abs(room.rotation % 90) > 1e-6)
    return walls.flatMap((wall): WallPart[] => wallParts(room, wall, all));
  const owned = layout(all).filter((w): boolean => w.owner === room.id);
  return owned.flatMap((edge): WallPart[] =>
    wallParts(effectiveRoom(room, edge.peers, all), edge.wall, all).flatMap(
      (p): WallPart[] => {
        const start = Math.max(p.start, edge.start),
          end = Math.min(p.start + p.length, edge.start + edge.length);
        return end > start
          ? [
              {
                ...p,
                start,
                length: end - start,
                oppositeFinish: oppositeFinish(edge.peers, all),
                thickness: sharedThickness(room, edge.peers, all),
              },
            ]
          : [];
      },
    ),
  );
}

const layouts = new WeakMap<Element[], PhysicalWall[]>();
function layout(all: Element[]): PhysicalWall[] {
  const existing = layouts.get(all);
  if (existing) return existing;
  const walls = physicalWalls(all);
  layouts.set(all, walls);
  return walls;
}

function effectiveRoom(room: Element, peers: string[], all: Element[]): Element {
  const heights = all
    .filter((e): boolean => peers.includes(e.id))
    .map((e): number => e.height ?? 2.8);
  return { ...room, height: Math.max(room.height ?? 2.8, ...heights) };
}
function oppositeFinish(peers: string[], all: Element[]): string | undefined {
  return peers.length
    ? (all.find((e): boolean => e.id === peers[0])?.finishes?.interior ?? 'plaster')
    : undefined;
}
function sharedThickness(room: Element, peers: string[], all: Element[]): number {
  return Math.max(
    room.finishes?.thickness ?? 0.12,
    ...all
      .filter((e): boolean => peers.includes(e.id))
      .map((e): number => e.finishes?.thickness ?? 0.12),
  );
}
/**
 * The wall parts of a room as they are built. Walls stand on the edges of a room, so at an
 * outer corner a quarter of the corner would stay open. There, north and south walls run
 * on to just behind the face of the other wall.
 */
export function builtWallParts(room: Element, all: Element[]): WallPart[] {
  const parts = ownedWallParts(room, all);
  const others = all.filter(
    (e) => e.kind === 'room' && e.id !== room.id && e.levelId === room.levelId,
  );
  const reach = (room.finishes?.thickness ?? 0.12) / 2 - 0.0005;
  const add = (x: number, y: number): number =>
    others.some((other) => touches(other, localPoint(other, worldPoint(room, { x, y }))))
      ? 0
      : reach;
  return parts.map((part) => {
    if (part.wall === 'east' || part.wall === 'west') return part;
    const y = part.wall === 'north' ? 0 : room.depth;
    const end = part.start + part.length;
    const start = part.start - (part.start < 1e-6 ? add(0, y) : 0);
    const stop = end + (end > room.width - 1e-6 ? add(room.width, y) : 0);
    return { ...part, start, length: stop - start };
  });
}
function touches(room: Element, { x, y }: { x: number; y: number }): boolean {
  const near = 0.01;
  return x > -near && x < room.width + near && y > -near && y < room.depth + near;
}
