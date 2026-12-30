import type { Element } from '@house/editor-state';
import type { Building } from '@house/project-model';
import type { Point } from '@house/scene';
import { SHADOW_PER_METRE } from '../geometry/shadow';
import { CUT_HEIGHT } from '../geometry/wall-runs';
import type { Piece } from './blocks';
import { footprintOf, isBehind } from './paint-order';
import type { Footprint } from './paint-order';
import { GROUND, project } from './projection';
import { houseFootprint, PLATE, storeys } from './storeys';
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
  const levels = storeys(elements, building, { ...options, site: Boolean(plot) });
  const highest = (levels.at(-1)?.base ?? 0) + CUT_HEIGHT;
  if (plot) return siteScene(levels, plot, highest);
  const house = houseFootprint(elements);
  return {
    storeys: levels,
    front: [],
    plate: house,
    lowest: -PLATE,
    highest,
    viewBox: viewBox(standing(house, -PLATE, highest)),
  };
}
function siteScene(
  levels: Storey[],
  plot: Building['plot'],
  highest: number,
): HouseScene {
  const plate = { x: 0, y: 0, right: plot.width, bottom: plot.depth };
  const lowest = GROUND - PLATE;
  const house = houseFootprint(levels.flatMap((l) => [...l.rooms, ...l.slabs]));
  const [ground, ...upper] = levels;
  const [back, front] = splitAtHouse(ground?.pieces ?? [], house);
  return {
    storeys: ground ? [{ ...ground, pieces: back }, ...upper] : [],
    front,
    plate,
    lowest,
    highest,
    viewBox: viewBox([
      ...standing(plate, lowest, CUT_HEIGHT),
      ...standing(house, 0, highest),
    ]),
  };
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
