import type { ModelElement, Wall } from '../element-schema';
import { resolveOpening, wallLength } from '../spatial-geometry';
interface Span {
  wall: Wall;
  offset: number;
  width: number;
}
export function villaOpenings(rooms: ModelElement[]): ModelElement[] {
  const result: ModelElement[] = [];
  for (const [i, a] of rooms.entries())
    for (const b of rooms.slice(i + 1)) connect(result, a, b);
  result.push(
    opening(
      rooms.find((r): boolean => r.id === 'GL') ?? rooms[0] ?? missingRoom(),
      { wall: 'north', offset: 1.6, width: 2.4 },
      'door',
      'Entry from veranda',
    ),
  );
  result.push(
    opening(
      rooms.find((r): boolean => r.id === 'BG') ?? rooms[0] ?? missingRoom(),
      { wall: 'south', offset: 3.5, width: 3.6 },
      'door',
      'Garage vehicle opening',
    ),
  );
  addWindows(result, rooms);
  addLivingGlazing(result, rooms);
  addBalconyDoors(result, rooms);
  return result.map((e): ModelElement => resolveOpening(e, rooms));
}
function connect(out: ModelElement[], a: ModelElement, b: ModelElement): void {
  if (!doorPairs.has([a.id, b.id].sort().join(':'))) return;
  const span = shared(a, b);
  if (!span || span.width < 1.2) return;
  const door = opening(
    a,
    { ...span, offset: span.offset + 0.15, width: 0.9 },
    'door',
    `${a.name} to ${b.name}`,
  );
  door.id = `D${String(out.length)}`;
  if (!door.opening) throw new Error('Door host missing');
  door.opening = { ...door.opening, destinationId: b.id };
  out.push(door);
}
function shared(a: ModelElement, b: ModelElement): Span | undefined {
  const y = Math.max(a.y, b.y),
    x = Math.max(a.x, b.x);
  if (Math.abs(a.x + a.width - b.x) < 1e-6)
    return {
      wall: 'east',
      offset: y - a.y,
      width: Math.min(a.y + a.depth, b.y + b.depth) - y,
    };
  if (Math.abs(b.x + b.width - a.x) < 1e-6)
    return {
      wall: 'west',
      offset: y - a.y,
      width: Math.min(a.y + a.depth, b.y + b.depth) - y,
    };
  if (Math.abs(a.y + a.depth - b.y) < 1e-6)
    return {
      wall: 'south',
      offset: x - a.x,
      width: Math.min(a.x + a.width, b.x + b.width) - x,
    };
  if (Math.abs(b.y + b.depth - a.y) < 1e-6)
    return {
      wall: 'north',
      offset: x - a.x,
      width: Math.min(a.x + a.width, b.x + b.width) - x,
    };
  return undefined;
}
function opening(
  r: ModelElement,
  s: Span,
  kind: 'door' | 'window',
  name: string,
): ModelElement {
  return {
    id: `${kind}-${r.id}-${s.wall}`,
    name,
    kind,
    levelId: r.levelId,
    x: 0,
    y: 0,
    width: s.width,
    depth: 0.12,
    rotation: 0,
    material: kind === 'window' ? 'glass' : 'timber',
    opening: {
      roomId: r.id,
      wall: s.wall,
      offset: s.offset,
      height: kind === 'window' ? 2.7 : 2.4,
      sill: kind === 'window' ? 0.2 : 0,
      hinge: 'left',
      swing: 'in',
    },
  };
}
function addWindows(out: ModelElement[], rooms: ModelElement[]): void {
  for (const r of rooms.filter((e): boolean => e.levelId !== 'B1'))
    for (const wall of exteriorWalls(r))
      out.push(
        opening(
          r,
          { wall, offset: 0.3, width: wallLength(r, wall) - 0.6 },
          'window',
          `${r.name} glazing`,
        ),
      );
}
function exteriorWalls(r: ModelElement): Wall[] {
  const list: Wall[] = [];
  if (r.x === 3) list.push('west');
  if (Math.abs(r.x + r.width - 19) < 1e-6) list.push('east');
  if (r.y === 8 || (r.y === 11 && r.levelId === 'G' && r.id !== 'GL')) list.push('north');
  if (Math.abs(r.y + r.depth - 23.5) < 1e-6 && !['BG', 'FM', 'FC'].includes(r.id))
    list.push('south');
  return list;
}

function missingRoom(): never {
  throw new Error('Reference room missing');
}

const doorPairs = new Set([
  'BE:BG',
  'BG:BS',
  'BC:BG',
  'G2:GB',
  'G2:GL',
  'GD:GP',
  'GK:GP',
  'GK:GW',
  'GD:GL',
  'G1:GL',
  'GD:GS',
  'GC:GD',
  'GS:GW',
  'G1:GE',
  'GC:GU',
  'GC:GS',
  'F4:FL',
  'F4:FB',
  'FG:FP',
  'FM:FP',
  'FE:FM',
  'FE:FW',
  'FC:FW',
  'FC:FG',
  'FG:FL',
]);
function addLivingGlazing(out: ModelElement[], rooms: ModelElement[]): void {
  const living = rooms.find((r): boolean => r.id === 'GL');
  if (!living) return;
  const west = opening(
    living,
    { wall: 'north', offset: 0.15, width: 1.3 },
    'window',
    'Living north glazing west',
  );
  const east = opening(
    living,
    { wall: 'north', offset: 4.15, width: 1.9 },
    'window',
    'Living north glazing east',
  );
  east.id += '-east';
  out.push(west, east);
}

function addBalconyDoors(out: ModelElement[], rooms: ModelElement[]): void {
  for (const r of rooms.filter((e): boolean => ['FM', 'FC'].includes(e.id)))
    out.push(
      opening(
        r,
        { wall: 'south', offset: 1, width: 2 },
        'door',
        `${r.name} balcony access`,
      ),
    );
}
