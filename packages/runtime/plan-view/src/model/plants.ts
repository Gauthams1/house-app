import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
import { objectHeight, shownHeight } from '../geometry/object-height';
import { plantCentre } from '../geometry/shadow';
import { UNITS } from '../plan-camera';
import type { DrawSymbol } from '../symbols/path-tools';
import { layerOf } from '../shapes/plan-layer';
import * as outdoor from '../symbols/outdoor';
import { drawFor, planSymbol } from '../symbols/symbol-kind';
import { piece } from './blocks';
import type { Block, Face, Piece } from './blocks';
import { flatAt, project, round } from './projection';
type Grow = (e: Element, height: number) => Face[];
const growths = new Map<DrawSymbol, Grow>([
  [outdoor.cactus, cactus],
  [outdoor.canes, canes],
  [outdoor.palm, palm],
]);
/** Plants keep the crown the plan draws for them, held up on a trunk. */
export function plantPiece(e: Element): Piece {
  const height = layerOf(e) === 'planting' ? objectHeight(e) : shownHeight(e);
  const grow = growths.get(drawFor(e)) ?? tree;
  // The bed only gives the plant its place in the painting order.
  const { footprint } = piece([
    { outline: square(plantCentre(e), girth(e) / 4), bottom: 0, top: 0, stuff: 'leaf' },
  ]);
  return { footprint, faces: grow(e, height), id: e.id };
}
const girth = (e: Element): number => Math.min(e.width, e.depth);
const square = ({ x, y }: Point, half: number): Point[] => [
  { x: x - half, y: y - half },
  { x: x + half, y: y - half },
  { x: x + half, y: y + half },
  { x: x - half, y: y + half },
];
function trunk(e: Element, top: number): Face[] {
  const outline = square(plantCentre(e), 0.06);
  const block: Block = { outline, bottom: 0, top, stuff: 'wood' };
  return top > 0.9 ? piece([block]).faces : [];
}
/** A ball seen from the side: the shaded crown with a smaller bright one up and to the left. */
function tree(e: Element, height: number): Face[] {
  const radius = girth(e) / 2;
  const centre = project(plantCentre(e), Math.max(height - radius, height / 2));
  const at = (shift: number, size: number): string =>
    `translate(${round(centre.x - shift)} ${round(centre.y - shift)}) scale(${round(size / UNITS)})`;
  const d = planSymbol(e).body;
  return [
    ...trunk(e, height * 0.6),
    { className: 'of-leaf dim', d, transform: at(0, 1) },
    { className: 'of-leaf lid', d, transform: at(radius * 0.13, 0.76) },
  ];
}
function palm(e: Element, height: number): Face[] {
  const { x, y } = plantCentre(e);
  const place = `translate(${String(x * UNITS)} ${String(y * UNITS)})`;
  const transform = `${flatAt(height * 0.6)} ${place}`;
  return [
    ...trunk(e, height * 0.6),
    { className: 'of-leaf lid', d: planSymbol(e).body, transform },
  ];
}
/** A saguaro holds up two arms. A low cactus is a barrel. */
function cactus(e: Element, height: number): Face[] {
  const wide = girth(e);
  const tall = height / wide;
  if (tall < 1.5) return tree(e, height);
  const arm = (side: number, from: number, to: number): string =>
    `M0 ${round(-tall * from)}h${round(side * 0.18)}q${round(side * 0.12)} 0 ${round(side * 0.12)} -.12V${round(-tall * to)}`;
  const d = `M0 0V${round(-tall)}${arm(-1, 0.38, 0.72)}${arm(1, 0.5, 0.84)}`;
  const { x, y } = project(plantCentre(e), 0);
  const at = (shift: number): string =>
    `translate(${round(x - shift)} ${round(y - 0.1 * wide)}) scale(${round(wide)})`;
  return [
    { className: 'of-leaf limb dim', d, transform: at(0) },
    { className: 'of-leaf limb lit', d, transform: at(wide * 0.03) },
  ];
}
/** Bare canes that fan out from the root: ocotillo and tall grasses. */
function canes(e: Element, height: number): Face[] {
  const centre = plantCentre(e);
  const root = project(centre, 0);
  const fan = Array.from({ length: 9 }, (_, i): string => {
    const angle = (i * 2 * Math.PI) / 9 + 0.3;
    const reach = (girth(e) / 2) * (i % 2 ? 0.6 : 0.9);
    const foot = {
      x: centre.x + Math.cos(angle) * reach,
      y: centre.y + Math.sin(angle) * reach,
    };
    const tip = project(foot, height * (i % 2 ? 1 : 0.85));
    const bend = {
      x: root.x + (tip.x - root.x) * 0.3,
      y: root.y + (tip.y - root.y) * 0.6,
    };
    return `M${round(root.x)} ${round(root.y)}Q${round(bend.x)} ${round(bend.y)} ${round(tip.x)} ${round(tip.y)}`;
  });
  return [{ className: 'of-leaf cane', d: fan.join('') }];
}
