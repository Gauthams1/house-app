import type { Element } from '@house/editor-state';
import { worldPoint } from '@house/project-model';
import type { Box, Building } from '@house/project-model';
import { ArrivalDrawing } from '../ArrivalDrawing';
import { thicknessAt, wallRuns } from '../geometry/wall-runs';
import { PlanWalls } from '../PlanWalls';
import { ElementShape } from '../shapes/ElementShape';
import { layerOf, planLayers } from '../shapes/plan-layer';
import { SiteDrawing } from '../SiteDrawing';
import { isPlant } from '../symbols/symbol-kind';
import type { FloorContent } from './floor-content';
import { cornersOf, flatShapes, sizeOf, written } from './flat-shapes';
import type { FlatShape } from './flat-shapes';
import { cover, hatching } from './hatching';
import type { Cover } from './hatching';
import { drawn, layer } from './ink';
import { lookOf } from './pens';
import type { Pens } from './pens';
import { boxCorners, onPaper } from './placement';
import type { Placement } from './placement';
export interface Plan {
  level: string;
  content: FloorContent;
  building: Building | undefined;
  /** Draws the plot too. */
  site: boolean;
}
/** The layers of the file, back to front. Drawing programs show them by these names. */
type Layers = [name: string, shapes: FlatShape[]][];
/** The shapes of the plan on the screen, painted in the same order, at their size. */
function planShapes({ level, content, building, site }: Plan, paper: Placement): Layers {
  const { elements, arrivals } = content;
  const layers = planLayers(elements);
  const runs = wallRuns(elements);
  const draw = (e: Element): FlatShape[] => {
    const middle = worldPoint(e, { x: 0, y: e.width / 2 });
    const thickness = e.kind === 'window' ? thicknessAt(runs, middle) : undefined;
    return flatShapes(
      <ElementShape element={e} building={building} thickness={thickness} />,
      { ...onPaper(paper, e), angle: e.rotation, scale: paper.scale },
      rolesOf(e),
    );
  };
  const flights = (
    <ArrivalDrawing elements={arrivals} level={level} building={building} />
  );
  return [
    ['plot', flatShapes(site && building && <SiteDrawing building={building} />, paper)],
    ['garden', [layers.ground, layers.planting].flat().flatMap(draw)],
    ['floors', layers.floor.flatMap(draw)],
    // Unlike the screen, the sheet shows a flight that comes up from below on its floor.
    ['stairs', [flatShapes(flights, paper), layers.circulation.flatMap(draw)].flat()],
    ['furniture', layers.object.flatMap(draw)],
    ['overhead', layers.overhead.flatMap(draw)],
    ['walls', flatShapes(<PlanWalls runs={runs} />, paper)],
    ['openings', layers.opening.flatMap(draw)],
    ['columns', layers.structure.flatMap(fins).flatMap(draw)],
  ];
}
/** Thickness of a timber fin, and the distance between two, in metres, as in 3D. */
const FIN = 0.06;
const FIN_SPACING = 0.18;
/** A timber screen is no solid block: the plan cuts through every one of its fins. */
function fins(e: Element): Element[] {
  if (e.architecture?.type !== 'screen' || e.material !== 'timber') return [e];
  const gaps = Math.max(1, Math.round((e.depth - FIN) / FIN_SPACING));
  return Array.from({ length: gaps + 1 }, (_, i): Element => {
    const corner = { x: 0, y: (i * (e.depth - FIN)) / gaps };
    return { ...e, ...worldPoint(e, corner), depth: FIN };
  });
}
/** Only what the pens look at: the layer, the kind of part, and whether it grows. */
function rolesOf(e: Element): string[] {
  return [
    `layer-${layerOf(e)}`,
    `type-${e.architecture?.type ?? 'none'}`,
    isPlant(e) ? 'plant' : 'made',
  ];
}
interface Ink {
  pens: Pens;
  /** Names on the floors, in millimetres. The joints of a floor stop around them. */
  names: Box[];
}
/** One group of finished lines for every layer of the plan. */
export function planMarks(plan: Plan, paper: Placement, { pens, names }: Ink): string[] {
  const layers = planShapes(plan, paper);
  const shapes = layers.flatMap(([, own]) => own);
  const covers = shapes.map(covering);
  const labels = names.map((n) => cover(boxCorners(n)));
  const joints = (shape: FlatShape): string => {
    const { finish, place, roles } = shape;
    if (!finish) return '';
    const use = roles.includes('floor') ? 'room' : 'garden';
    const above = covers.slice(shapes.indexOf(shape) + 1).flat();
    return hatching({ finish, use, place, ...sizeOf(shape) }, [...above, ...labels]);
  };
  const ink = (shape: FlatShape): string => {
    const { hidden, pen, ...look } = lookOf(shape.roles);
    if (hidden) return '';
    const outline = drawn(written(shape), { ...look, pen: pen && pens[pen] });
    return outline + drawn(joints(shape), { pen: pens.hatch });
  };
  return layers.map(([name, own]) => layer(name, own.map(ink)));
}
/** What a shape hides: all of its area when it is filled. */
function covering(shape: FlatShape): Cover[] {
  const { fill, hidden } = lookOf(shape.roles);
  return fill === 'none' || hidden ? [] : cornersOf(shape).map(cover);
}
