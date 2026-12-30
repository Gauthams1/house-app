import type { Element } from '@house/editor-state';
import { objectBox } from '@house/project-model';
import type { Building } from '@house/project-model';
import { CUT_HEIGHT, wallRuns } from '../geometry/wall-runs';
import type { WallRun } from '../geometry/wall-runs';
import { isSurface, planLayers } from '../shapes/plan-layer';
import type { Piece } from './blocks';
import { paintOrder } from './paint-order';
import type { Footprint } from './paint-order';
import { elementPiece, wallPieces } from './pieces';
import { isPlant } from '../symbols/symbol-kind';
/** Thickness of the plate under a floor, in metres. */
export const PLATE = 0.4;
export interface ModelOptions {
  /** Floors to show, by id. All of them when left out. */
  floors?: string[] | undefined;
  /** Air between two floors, in metres. */
  gap?: number | undefined;
  /** Puts the house on its plot, with its garden. Basements are then under ground. */
  site?: boolean | undefined;
}
export interface Storey {
  id: string;
  /** Height of the floor in the model, in metres. */
  base: number;
  rooms: Element[];
  voids: Element[];
  /** Balconies, terraces and other slabs that belong to the house. */
  slabs: Element[];
  objects: Element[];
  structure: Element[];
  runs: WallRun[];
  /** Everything that stands up, back to front. */
  pieces: Piece[];
}
export const levelOf = (e: Element): string => e.levelId ?? 'G';
export const onPlot = (e: Element): boolean =>
  e.architecture?.anchor === 'site' || e.kind === 'ramp';
/** Ids of the floors a model shows, lowest first. */
export function shownFloors(
  building: Building | undefined,
  { floors, site = false }: ModelOptions,
): string[] {
  return [...(building?.levels ?? [{ id: 'G', elevation: 0 }])]
    .sort((a, b) => a.elevation - b.elevation)
    .filter((l) => (!floors || floors.includes(l.id)) && !(site && l.elevation < 0))
    .map((l) => l.id);
}
/** Height of a floor in the model, counted from the lowest one shown. */
export const baseOf = (index: number, gap = 0): number =>
  Math.max(0, index) * (CUT_HEIGHT + PLATE + gap);
/** Splits a house into floors, lowest first, ready to be painted one after the other. */
export function storeys(
  elements: Element[],
  building: Building | undefined,
  options: ModelOptions,
): Storey[] {
  return shownFloors(building, options).map((id, i) => {
    const own = elements.filter((e) => levelOf(e) === id);
    const shown = options.site ? own : withoutPlot(own);
    return storey(shown, building, id, baseOf(i, options.gap));
  });
}
function storey(
  elements: Element[],
  building: Building | undefined,
  id: string,
  base: number,
): Storey {
  const layers = planLayers(elements);
  const runs = wallRuns(elements);
  const standing = (
    ['planting', 'object', 'circulation', 'opening', 'structure'] as const
  )
    .flatMap((layer) => layers[layer])
    .map((e) => elementPiece(e, building))
    .filter((p) => p !== undefined);
  return {
    id,
    base,
    runs,
    rooms: layers.floor,
    voids: layers.circulation.filter((e) => e.kind === 'void'),
    slabs: layers.ground.filter((e) => !onPlot(e)),
    objects: layers.object,
    structure: layers.structure,
    pieces: paintOrder([...wallPieces(runs), ...standing]),
  };
}
/** Without its plot a model keeps what stands on the house's own floors and slabs. */
export function withoutPlot(own: Element[]): Element[] {
  const house = houseFootprint(own);
  const rooms = own.filter((e) => e.kind === 'room').map(objectBox);
  const indoors = (box: Footprint): boolean => rooms.some((r) => touches(box, r, -0.3));
  const kept = own.filter((e) => {
    const box = objectBox(e);
    if (onPlot(e) || !touches(box, house, -0.01)) return false;
    return !isPlant(e) || indoors(box);
  });
  // A door or a window goes where its wall goes, whichever side of the house that is.
  const ids = new Set(kept.map((e) => e.id));
  return own.filter((e) => ids.has(e.opening?.roomId ?? e.id));
}
/** Ground covered by the rooms and the slabs that join them. */
export function houseFootprint(elements: Element[]): Footprint {
  const rooms = elements.filter((e) => e.kind === 'room').map(objectBox);
  const first = rooms.reduce(around, rooms[0] ?? { x: 0, y: 0, right: 1, bottom: 1 });
  return elements
    .filter((e) => e.kind === 'component' && isSurface(e) && !onPlot(e))
    .map(objectBox)
    .filter((box) => touches(box, first, 0.05))
    .reduce(around, first);
}
export function around(a: Footprint, b: Footprint): Footprint {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    right: Math.max(a.right, b.right),
    bottom: Math.max(a.bottom, b.bottom),
  };
}
function touches(a: Footprint, b: Footprint, slack: number): boolean {
  const across = a.x < b.right + slack && a.right > b.x - slack;
  return across && a.y < b.bottom + slack && a.bottom > b.y - slack;
}
