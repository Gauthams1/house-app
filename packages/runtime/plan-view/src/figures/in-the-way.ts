import type { Box } from '@house/project-model';
import type { Element, Preferences } from '@house/editor-state';
import { dimensionLines } from '../annotations/dimension-lines';
import { floorLabels } from '../annotations/floor-labels';
import { labelBox } from '../annotations/room-label';
import { doorSweep } from '../geometry/clear-floor';
import { boundsOf, footprint } from '../geometry/footprint';
import type { WallRun } from '../geometry/wall-runs';
import { toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
import { layerOf } from '../shapes/plan-layer';
import type { PlanLayer } from '../shapes/plan-layer';
import type { Obstacle } from './place-figures';
/** How much it hurts to hide these. */
const COST = { wall: 4, sweep: 2.5, object: 1.6, own: 6, words: 3, line: 1.5 };
const standing: PlanLayer[] = ['object', 'structure', 'circulation'];
export interface Drawn {
  elements: Element[];
  runs: WallRun[];
  view: PlanView;
  preferences: Preferences;
  /** What the drawing shows beside the house itself. */
  names: boolean;
  dimensions: boolean;
}
/** Everything on the drawing that figures of this element should leave in sight. */
export function inTheWay(e: Element, drawn: Drawn): Obstacle[] {
  const { view, elements, preferences } = drawn;
  const lines = drawn.dimensions ? dimensionLines(elements, view, preferences) : [];
  const words = [...wordsOn(drawn), ...lines.flatMap((l) => l.texts.map((t) => t.box))];
  return [
    ...onScreen(solids(e, drawn), view),
    ...words.map((b): Obstacle => ({ ...b, cost: COST.words, text: true })),
    ...lines.map((l): Obstacle => ({ ...l.box, cost: COST.line })),
  ];
}
/** What an element covers on screen, if it stands on the floor of the house. */
export function coverOnScreen(e: Element, view: PlanView): Box | undefined {
  if (![...standing, 'opening'].includes(layerOf(e))) return undefined;
  const cover = e.kind === 'door' ? doorSweep(e) : boundsOf(footprint(e));
  return onScreen([{ ...cover, cost: 0 }], view)[0];
}
/** North arrow, scale bar and names. */
function wordsOn({ view, elements, preferences, names }: Drawn): Box[] {
  const { width, height } = view.size;
  const fixed = [
    { x: width - 46, y: 10, right: width - 14, bottom: 54 },
    { x: width - 200, y: height - 32, right: width - 12, bottom: height - 8 },
  ];
  if (!names) return fixed;
  const { rooms, key } = floorLabels({ elements, view, preferences });
  return [...fixed, ...rooms.map(labelBox), ...key];
}
function onScreen(obstacles: Obstacle[], view: PlanView): Obstacle[] {
  return obstacles.map((o): Obstacle => {
    const from = toScreen(view, { x: o.x, y: o.y });
    const to = toScreen(view, { x: o.right, y: o.bottom });
    return { ...o, ...from, right: to.x, bottom: to.y };
  });
}
/** Walls, door sweeps and things that stand on the floor, in metres. */
function solids(e: Element, { elements, runs }: Drawn): Obstacle[] {
  const walls = runs.map(({ from, to, thickness: t }): Obstacle => {
    const { x, y, right, bottom } = boundsOf([from, to]);
    const half = t / 2;
    return {
      x: x - half,
      y: y - half,
      right: right + half,
      bottom: bottom + half,
      cost: COST.wall,
    };
  });
  const things = elements.flatMap((o): Obstacle[] => {
    if (o.kind === 'door') return [{ ...doorSweep(o), cost: COST.sweep }];
    const own = o.id === e.id && o.kind !== 'room';
    if (!own && !standing.includes(layerOf(o))) return [];
    return [{ ...boundsOf(footprint(o)), cost: own ? COST.own : COST.object, own }];
  });
  return [...walls, ...things];
}
