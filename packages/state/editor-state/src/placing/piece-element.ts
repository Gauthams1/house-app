import {
  assetCatalog,
  containsPoint,
  isPlaceable,
  nextElementId,
  openingDestination,
  partNames,
  resolveOpening,
  shortAssetName,
} from '@house/project-model';
import { uniqueId } from '../spatial-reducers';
import type { Element } from '../workspace-data';
import { partDefaults } from './part-defaults';
import type { Piece, PieceOf, Place } from './piece';
const DEFAULT_CEILING = 2.8;
/** Height of the rooms on the floor a piece is set down on, in metres. */
export function ceilingOf({ building, activeLevel }: Place): number {
  return building?.levels.find((l) => l.id === activeLevel)?.height ?? DEFAULT_CEILING;
}
export function roomsOn({ building, elements, activeLevel }: Place): Element[] {
  return elements.filter(
    (e) => e.kind === 'room' && (!building || (e.levelId ?? 'G') === activeLevel),
  );
}
const newId = ({ building, elements }: Place, prefix: string): string =>
  building ? nextElementId(elements, prefix) : uniqueId(elements, prefix);
const onFloor = ({ building, activeLevel }: Place): Pick<Element, 'levelId'> =>
  building ? { levelId: activeLevel } : {};
function levelName({ building }: Place, id: string): string {
  return building?.levels.find((l) => l.id === id)?.name ?? id;
}
/** To a tenth of a millimetre: no dust from the arithmetic gets into the file. */
const tidy = (metres: number): number => Math.round(metres * 1e4) / 1e4;
/** Exactly what setting the piece down would add, or undefined when it has no host. */
export function pieceElement(place: Place, piece: Piece): Element | undefined {
  const e = elementFor(place, piece);
  return (
    e && {
      ...e,
      x: tidy(e.x),
      y: tidy(e.y),
      width: tidy(e.width),
      depth: tidy(e.depth),
    }
  );
}
function elementFor(place: Place, piece: Piece): Element | undefined {
  switch (piece.kind) {
    case 'room':
      return room(place, piece);
    case 'door':
    case 'window':
      return opening(place, piece);
    case 'stair':
    case 'ramp':
      return link(place, piece);
    case 'part':
      return part(place, piece);
    case 'void':
      return floorVoid(place, piece);
    case 'object':
      return object(place, piece);
  }
}
/** A new room has walls like the others on its floor. */
function room(place: Place, { kind, material, ...rect }: PieceOf<'room'>): Element {
  const others = roomsOn(place);
  const names = new Set(others.map((r): string => r.name));
  const finishes = others.at(-1)?.finishes;
  let n = 1;
  while (names.has(`Room ${String(n)}`)) n += 1;
  return {
    id: newId(place, 'R'),
    name: `Room ${String(n)}`,
    kind,
    ...onFloor(place),
    ...rect,
    rotation: 0,
    material,
    height: ceilingOf(place),
    ...(finishes ? { finishes } : {}),
  };
}
const openings = {
  door: { prefix: 'D', height: 2.4, sill: 0, depth: 0.12, material: 'timber' },
  window: { prefix: 'W', height: 1.2, sill: 0.9, depth: 0.12, material: 'glass' },
} as const;
function opening(place: Place, piece: PieceOf<'door' | 'window'>): Element | undefined {
  const host = roomsOn(place).find((r) => r.id === piece.roomId);
  if (!host) return undefined;
  const { prefix, height, sill, ...look } = openings[piece.kind];
  const destinationId =
    piece.kind === 'door' ? openingDestination(host, piece, place.elements) : undefined;
  const beyond = place.elements.find((e) => e.id === destinationId)?.name ?? 'outside';
  return resolveOpening(
    {
      id: newId(place, prefix),
      name: piece.kind === 'door' ? `${host.name} to ${beyond}` : `${host.name} glazing`,
      kind: piece.kind,
      ...onFloor(place),
      x: 0,
      y: 0,
      width: piece.width,
      rotation: 0,
      ...look,
      opening: {
        roomId: host.id,
        wall: piece.wall,
        offset: piece.offset,
        height: Math.min(height, (host.height ?? DEFAULT_CEILING) - sill - 0.1),
        ...(sill ? { sill } : {}),
        hinge: 'left',
        swing: 'in',
        ...(destinationId ? { destinationId } : {}),
      },
    },
    place.elements,
  );
}
function link(place: Place, piece: PieceOf<'stair' | 'ramp'>): Element {
  const { kind, to, ...rect } = piece;
  const from = place.activeLevel;
  return {
    id: newId(place, 'V'),
    name: `${levelName(place, from)} to ${levelName(place, to)}${kind === 'ramp' ? ' ramp' : ''}`,
    kind,
    ...onFloor(place),
    ...rect,
    material: 'concrete',
    circulation: { from, to, landing: 1.2 },
  };
}
function part(place: Place, piece: PieceOf<'part'>): Element {
  const { type, x, y, width, depth, rotation } = piece;
  const { above, offset, height, material, anchor } = partDefaults[type];
  const base = above === 'ceiling' ? ceilingOf(place) : 0;
  return {
    id: newId(place, 'A'),
    name: partNames[type],
    kind: 'component',
    ...onFloor(place),
    ...{ x, y, width, depth, rotation },
    height: height ?? ceilingOf(place),
    material,
    architecture: { type, offset: base + offset, anchor },
  };
}
function floorVoid(place: Place, piece: PieceOf<'void'>): Element {
  const host = roomsOn(place).find((r) => r.id === piece.roomId);
  return {
    id: newId(place, 'V'),
    name: 'Floor void',
    ...onFloor(place),
    ...piece,
    rotation: host?.rotation ?? 0,
    material: 'none',
    height: 0.15,
  };
}
/** A thing from the library belongs to the room it stands in, and moves with it. */
function object(
  place: Place,
  { assetId, x, y, rotation }: PieceOf<'object'>,
): Element | undefined {
  const asset = assetCatalog.find((a) => a.id === assetId);
  if (!asset || !isPlaceable(asset)) return undefined;
  const host = roomsOn(place).find((r) => containsPoint(r, { x, y }));
  return {
    id: newId(place, 'F'),
    name: shortAssetName(asset.name),
    kind: 'furniture',
    ...onFloor(place),
    ...(host ? { roomId: host.id } : {}),
    x,
    y,
    width: asset.width,
    depth: asset.depth,
    rotation,
    material: 'stone',
    assetId,
  };
}
