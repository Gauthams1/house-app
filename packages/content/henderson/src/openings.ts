import { resolveOpening } from '@house/project-model';
import type { ModelElement, Wall } from '@house/project-model';

const GLAZED_GROUND = ['GR1', 'GR2', 'GR6', 'GR7', 'GR8'];
const GLAZED_UPPER = ['UP1', 'UP2', 'UP3', 'UP4'];
// room a, room b (east neighbour), optional offset along a's east wall
const DOORS: [string, string, number?][] = [
  ['GR1', 'GR2'],
  ['GR2', 'GR3'],
  ['GR3', 'GR4'],
  ['GR4', 'GR5'],
  ['GR5', 'GR6'],
  ['GR6', 'GR7'],
  ['GR7', 'GR8'],
  ['GR8', 'GR9'],
  ['UP1', 'UP5'],
  ['UP5', 'UP2', 2.4],
  ['UP2', 'UP3', 0.9],
  ['UP3', 'UP4', 2],
];
interface Place {
  wall: Wall;
  offset: number;
  width: number;
  to?: string;
}
function opening(
  r: ModelElement,
  p: Place,
  kind: 'door' | 'window',
  name: string,
): ModelElement {
  const door = kind === 'door';
  return {
    id: `${kind}-${r.id}-${p.wall}-${String(Math.round(p.offset * 100))}`,
    name,
    kind,
    levelId: r.levelId,
    x: 0,
    y: 0,
    width: p.width,
    depth: 0.12,
    rotation: 0,
    material: door ? 'MAT-007' : 'glass',
    opening: {
      roomId: r.id,
      wall: p.wall,
      offset: p.offset,
      height: door ? 2.4 : Math.min(3.2, (r.height ?? 3.2) - 0.4),
      sill: door ? 0 : 0.12,
      hinge: 'left',
      swing: 'in',
      ...(p.to ? { destinationId: p.to } : {}),
    },
  };
}
function frontGlazing(rooms: ModelElement[]): ModelElement[] {
  return rooms
    .filter((r): boolean => [...GLAZED_GROUND, ...GLAZED_UPPER].includes(r.id))
    .map((r): ModelElement =>
      opening(
        r,
        { wall: 'north', offset: 0.3, width: r.width - 0.6 },
        'window',
        `${r.name} front glazing`,
      ),
    );
}
function interiorDoors(rooms: ModelElement[]): ModelElement[] {
  const byId = new Map(rooms.map((r): [string, ModelElement] => [r.id, r]));
  return DOORS.map(([a, b, at]): ModelElement => {
    const room = byId.get(a);
    const next = byId.get(b);
    if (!room || !next) throw new Error(`Henderson door rooms missing: ${a}, ${b}`);
    const place = {
      wall: 'east' as const,
      offset: at ?? room.depth / 2 - 0.45,
      width: 0.9,
      to: b,
    };
    return opening(room, place, 'door', `${room.name} to ${next.name}`);
  });
}
function entry(rooms: ModelElement[]): ModelElement[] {
  const hall = rooms.find((r): boolean => r.id === 'GR4');
  if (!hall) throw new Error('Henderson entry hall missing');
  return [
    opening(
      hall,
      { wall: 'north', offset: hall.width / 2 - 0.7, width: 1.4 },
      'door',
      'Timber pivot entry door',
    ),
  ];
}
export function hendersonOpenings(rooms: ModelElement[]): ModelElement[] {
  const glazing = frontGlazing(rooms).filter((e): boolean => e.opening?.roomId !== 'GR4');
  return [...glazing, ...interiorDoors(rooms), ...entry(rooms)].map((e): ModelElement =>
    resolveOpening(e, rooms),
  );
}
