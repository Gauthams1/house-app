import type { Element, ProjectFile } from '@house/editor-state';
import { objectBox } from '@house/project-model';
import type { Box, Building } from '@house/project-model';
import { doorSweep } from '../geometry/clear-floor';
import { around, levelOf, onPlot, withoutPlot } from '../model/storeys';
import { isPlant } from '../symbols/symbol-kind';
/** What one floor plan shows. */
export interface FloorContent {
  /** What stands on the floor. */
  elements: Element[];
  /** Stairs and ramps that end here and start on another floor. */
  arrivals: Element[];
}
/** Boxes in metres, around all floors: so every sheet of a project lies the same way. */
export interface Extent {
  house: Box;
  /** The house with its garden and plot. */
  all: Box;
  plot?: Box | undefined;
}
export interface ProjectFloors {
  /** The floor on the sheet with its garden, and without it. */
  full: FloorContent;
  house: FloorContent;
  extent: Extent;
}
/** The floor asked for. Without one: the floor all elements are on, else the ground. */
export function shownFloor(file: ProjectFile, level: string | undefined): string {
  const found = [...new Set(file.elements.map(levelOf))];
  const id = level ?? (found.length === 1 ? found[0] : undefined);
  return file.building?.levels.find((l): boolean => l.id === id)?.id ?? 'G';
}
const nothing: FloorContent = { elements: [], arrivals: [] };
/** Paper for a project that holds nothing yet, in metres. */
const EMPTY: Box = { x: 0, y: 0, right: 10, bottom: 10 };
export function projectFloors(file: ProjectFile, id: string): ProjectFloors {
  const levels = file.building?.levels.map((l): string => l.id) ?? ['G'];
  const floors = new Map(levels.map((l) => [l, floorContent(file, l)] as const));
  const houses = new Map([...floors].map(([l, f]) => [l, houseOnly(f)] as const));
  return {
    full: floors.get(id) ?? nothing,
    house: houses.get(id) ?? nothing,
    extent: extentOf([...floors.values()], [...houses.values()], file.building?.plot),
  };
}
function extentOf(
  floors: FloorContent[],
  houses: FloorContent[],
  size: Building['plot'] | undefined,
): Extent {
  const plot = size && { x: 0, y: 0, right: size.width, bottom: size.depth };
  const house = boxAround(houses.flatMap(boxes)) ?? plot ?? EMPTY;
  return { house, plot, all: floors.flatMap(boxes).reduce(around, plot ?? house) };
}
function floorContent(file: ProjectFile, id: string): FloorContent {
  const elements = file.elements.filter(
    (e): boolean => !file.building || levelOf(e) === id,
  );
  const flights = elements.filter((e): boolean => Boolean(e.circulation));
  // A flight that goes on from here lies on top of the one that comes up below it.
  const arrivals = file.elements.filter(
    (e): boolean =>
      e.circulation?.to === id &&
      !flights.some((own): boolean => overlap(objectBox(own), withLanding(e))),
  );
  return { elements, arrivals };
}
/** Rooms, and all that stands in them or is built onto them. */
function houseOnly({ elements, arrivals }: FloorContent): FloorContent {
  const own = [...elements, ...arrivals];
  const rooms = own.filter((e): boolean => e.kind === 'room').map(objectBox);
  const near = new Set(withoutPlot(own));
  const indoors = (e: Element): boolean =>
    rooms.some((r): boolean => overlap(r, objectBox(e)));
  const kept = (e: Element): boolean => {
    if (!rooms.length) return !onPlot(e) && !isPlant(e);
    return near.has(e) || (e.kind === 'ramp' && indoors(e));
  };
  return { elements: elements.filter(kept), arrivals: arrivals.filter(kept) };
}
/** Windows lie in their walls; a door needs the ground its leaf sweeps. */
function boxes({ elements, arrivals }: FloorContent): Box[] {
  return [
    ...elements
      .filter((e): boolean => e.kind !== 'window')
      .map((e) => (e.kind === 'door' ? doorSweep(e) : objectBox(e))),
    ...arrivals.map(withLanding),
  ];
}
/** Ground a flight needs, with the landing at its end. */
function withLanding(e: Element): Box {
  return objectBox({ ...e, depth: e.depth + (e.circulation?.landing ?? 0) });
}
/** True when two boxes share more than a line. */
function overlap(a: Box, b: Box): boolean {
  const across = Math.min(a.right, b.right) - Math.max(a.x, b.x);
  const along = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
  return across > 0.1 && along > 0.1;
}
function boxAround([first, ...rest]: Box[]): Box | undefined {
  return first && rest.reduce(around, first);
}
export function contentBox(content: FloorContent): Box | undefined {
  return boxAround(boxes(content));
}
