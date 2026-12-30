import type { Element } from '@house/editor-state';
import type { Building } from '@house/project-model';
import type { Point } from '@house/scene';
import { SHADOW_PER_METRE } from '../geometry/shadow';
import { CUT_HEIGHT } from '../geometry/wall-runs';
import type { Piece } from './blocks';
import { footprintOf, isBehind } from './paint-order';
import type { Footprint } from './paint-order';
import { GROUND, project } from './projection';
import { baseOf, houseFootprint, levelOf, PLATE, shownFloors, storeys } from './storeys';
import type { ModelOptions, Storey } from './storeys';
/** Height the shadow of a model on the table is drawn for, in metres. */
export const TABLE_SHADOW = 3;
export interface HouseScene {
  storeys: Storey[];
  /** Garden pieces that also hide the upper floors, painted last. */
  front: Piece[];
  /** Ground the model covers: its plot, or the house alone. */
  plate: Footprint;
  /** Underside of the lowest plate and top of the highest wall, in metres. */
  lowest: number;
  highest: number;
  viewBox: [x: number, y: number, width: number, height: number];
}
export function houseScene(
  elements: Element[],
  building: Building | undefined,
  options: ModelOptions,
): HouseScene {
  const plot = options.site ? building?.plot : undefined;
  const frame = modelFrame(elements, building, options);
  const [ground, ...upper] = storeys(elements, building, {
    ...options,
    site: Boolean(plot),
  });
  if (!ground) return { ...frame, storeys: [], front: [] };
  if (!plot) return { ...frame, storeys: [ground, ...upper], front: [] };
  const [back, front] = splitAtHouse(ground.pieces, frame.house);
  return { ...frame, storeys: [{ ...ground, pieces: back }, ...upper], front };
}
type Frame = Omit<HouseScene, 'storeys' | 'front'> & { house: Footprint };
/** What a model covers and how high it stands, without working out any of its parts. */
function modelFrame(
  elements: Element[],
  building: Building | undefined,
  options: ModelOptions,
): Frame {
  const plot = options.site ? building?.plot : undefined;
  const floors = shownFloors(building, { ...options, site: Boolean(plot) });
  const highest = baseOf(floors.length - 1, options.gap) + CUT_HEIGHT;
  const base = houseFootprint(
    plot ? elements.filter((e) => floors.includes(levelOf(e))) : elements,
  );
  return plot ? plotFrame(plot, base, highest) : houseFrame(base, highest);
}
function houseFrame(house: Footprint, highest: number): Frame {
  const box = viewBox(standing(house, -PLATE, highest));
  return { house, plate: house, lowest: -PLATE, highest, viewBox: box };
}
function plotFrame(plot: Building['plot'], house: Footprint, highest: number): Frame {
  const plate = { x: 0, y: 0, right: plot.width, bottom: plot.depth };
  const lowest = GROUND - PLATE;
  const corners = [
    ...standing(plate, lowest, CUT_HEIGHT),
    ...standing(house, 0, highest),
  ];
  return { house, plate, lowest, highest, viewBox: viewBox(corners) };
}
/** Size of the drawing of a model in metres, to choose one scale for several of them. */
export function modelSize(
  elements: Element[],
  building: Building | undefined,
  options: ModelOptions = {},
): { width: number; height: number } {
  const [, , width, height] = modelFrame(elements, building, options).viewBox;
  return { width, height };
}
/** Trees and garden walls south and west of the house stand in front of all its floors. */
function splitAtHouse(pieces: Piece[], house: Footprint): [Piece[], Piece[]] {
  const inFront = ({ footprint: f }: Piece): boolean =>
    isBehind(house, f) && (f.y >= house.bottom || f.right <= house.x);
  return [pieces.filter((p) => !inFront(p)), pieces.filter(inFront)];
}
export function plateCorners({ x, y, right, bottom }: Footprint): Point[] {
  return [
    { x, y },
    { x: right, y },
    { x: right, y: bottom },
    { x, y: bottom },
  ];
}
function standing(plate: Footprint, low: number, high: number): Point[] {
  return plateCorners(plate).flatMap((p) => [project(p, low), project(p, high)]);
}
/** Room for a line around the model, and for its shadow at the right. */
function viewBox(points: Point[]): HouseScene['viewBox'] {
  const box = footprintOf(points);
  const shadow = TABLE_SHADOW * SHADOW_PER_METRE * 2 * 0.866;
  const [margin, width, height] = [0.3, box.right - box.x, box.bottom - box.y];
  return [box.x - margin, box.y - margin, width + shadow + margin, height + margin * 2];
}
