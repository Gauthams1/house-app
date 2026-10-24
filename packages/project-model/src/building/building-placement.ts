import type { ProjectFile } from '../project-file';
import type { ModelElement, Wall } from '../element-schema';
import { nextElementId } from './building-initialize';
import { resolveOpening, wallLength } from '../spatial-geometry';
import { wallOpenings } from '../opening-intervals';
export function addWindow(
  file: ProjectFile,
  command: { roomId: string; wall: Wall },
): ModelElement {
  const room = file.elements.find(
    (e): boolean => e.id === command.roomId && e.kind === 'room',
  );
  if (!room) throw new Error('Select a room first.');
  const intervals = wallOpenings(room, command.wall, file.elements);
  const offset = intervals.reduce(
    (end, i): number => Math.max(end, i.offset + i.width + 0.1),
    0.1,
  );
  if (offset + 1.2 > wallLength(room, command.wall))
    throw new Error('No free 1.2 m span on this wall.');
  return resolveOpening(
    {
      id: nextElementId(file.elements, 'W'),
      name: 'Window',
      kind: 'window',
      levelId: room.levelId ?? 'G',
      x: 0,
      y: 0,
      width: 1.2,
      depth: 0.12,
      rotation: 0,
      material: 'glass',
      opening: {
        roomId: room.id,
        wall: command.wall,
        offset,
        height: 1.2,
        sill: 0.9,
        hinge: 'left',
        swing: 'in',
      },
    },
    file.elements,
  );
}
export function addCirculation(
  file: ProjectFile,
  command: { kind: 'stair' | 'ramp'; from: string; to: string },
): ModelElement {
  const f = file.building?.footprint;
  if (!f) throw new Error('Set up the plot first.');
  const position = circulationPosition(file, command.from);
  return {
    id: nextElementId(file.elements, 'V'),
    name: command.kind === 'stair' ? 'Straight stair' : 'Ramp',
    kind: command.kind,
    levelId: command.from,
    ...position,
    width: 1.2,
    depth: 4,
    rotation: 0,
    material: 'concrete',
    circulation: { from: command.from, to: command.to, landing: 1.2 },
  };
}
export function circulationMetrics(
  e: ModelElement,
  file: Pick<ProjectFile, 'building'>,
): { rise: number; risers: number; riser: number; tread: number; slope: number } {
  const from = file.building?.levels.find((l): boolean => l.id === e.circulation?.from);
  const to = file.building?.levels.find((l): boolean => l.id === e.circulation?.to);
  const rise = (to?.elevation ?? 0) - (from?.elevation ?? 0);
  const risers = Math.max(2, Math.round(Math.abs(rise) / 0.18));
  return {
    rise,
    risers,
    riser: Math.abs(rise) / risers,
    tread: e.depth / (risers - 1),
    slope: Math.abs(rise) / e.depth,
  };
}

function circulationPosition(
  file: ProjectFile,
  levelId: string,
): { x: number; y: number } {
  const f = file.building?.footprint;
  if (!f) throw new Error('Missing footprint');
  const used = file.elements.filter(
    (e): boolean => !!e.circulation && e.levelId === levelId,
  );
  const candidates = Array.from({ length: 100 }, (_, n) => ({
    x: f.x + 0.5 + (n % 10) * 1.5,
    y: f.y + 0.5 + Math.floor(n / 10) * 5.5,
  }));
  const point = candidates.find(
    (p): boolean =>
      p.x + 1.2 <= f.x + f.width &&
      p.y + 5.2 <= f.y + f.depth &&
      used.every(
        (e): boolean => Math.abs(e.x - p.x) >= 1.5 || Math.abs(e.y - p.y) >= 5.5,
      ),
  );
  if (!point) throw new Error('No free circulation space inside the house footprint.');
  return point;
}
