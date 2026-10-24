import type { Element } from '@house/editor-state';
import { physicalWalls, wallParts, walls } from '@house/project-model';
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
