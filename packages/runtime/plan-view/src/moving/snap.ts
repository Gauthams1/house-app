import {
  draggedElement,
  isExplicitWall,
  resolveOpening,
  rotatePoint,
} from '@house/project-model';
import type { Point } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { tidy } from '../figures/apply-figure';
import type { Floor } from '../figures/element-figures';
import { clamp } from '../figures/figure-line';
import { boundsOf, footprint } from '../geometry/footprint';
import { openingWall } from '../geometry/opening-wall';
import { across, ends, pullsOn } from './pulls';
import type { Axis, Part, Pull } from './pulls';
/** A thin line that shows what a moving element lines up with, in metres. */
export interface Guide {
  from: Point;
  to: Point;
}
export interface Placement {
  next: Element;
  guides: Guide[];
}
export interface Ruler {
  floor: Floor;
  /** Pixels per metre: what is close depends on how far the drawing is zoomed. */
  scale: number;
  /** Free movement: no steps, and nothing pulls. */
  free: boolean;
}
/** Steps of 0.10 m on the plot, the same for every element. */
export function toStep(value: number): number {
  return Math.round(value * 10) / 10;
}
export function toMillimetre(value: number): number {
  return Math.round(value * 1000) / 1000;
}
/** Moves an element. Walls, neighbours and the middle of the room pull at it. */
export function moveBy(e: Element, by: Point, ruler: Ruler): Placement {
  // A wall moves only across its length, so that the rooms beside it stay square.
  const step = isExplicitWall(e) ? along(by, e.rotation + 90) : by;
  const raw = { ...e, x: e.x + step.x, y: e.y + step.y };
  if (ruler.free) return { next: toExactly(raw, ruler.floor), guides: [] };
  const x = settle('x', raw, e, ruler);
  const y = settle('y', raw, e, ruler);
  const next = draggedElement(e, { x: x.at, y: y.at }, ruler.floor.elements);
  return {
    next,
    guides: [...guidesOn('x', next, x.pulls), ...guidesOn('y', next, y.pulls)],
  };
}
function toExactly(raw: Element, floor: Floor): Element {
  const at = { x: toMillimetre(raw.x), y: toMillimetre(raw.y) };
  return draggedElement(raw, at, floor.elements);
}
/** The part of a movement that goes in one direction. */
function along(by: Point, degrees: number): Point {
  const { x, y } = rotatePoint({ x: 1, y: 0 }, degrees);
  const far = by.x * x + by.y * y;
  return { x: far * x, y: far * y };
}
/** Moves an element by exactly this much. A door or window goes along its own wall. */
export function stepBy(e: Element, by: Point, floor: Floor): Element {
  const ruler = { floor, scale: 1, free: true };
  if (!e.opening) return moveBy(e, by, ruler).next;
  const wall = openingWall(e, floor.elements);
  if (!wall) return e;
  const far = by.x * wall.along.x + by.y * wall.along.y;
  const offset = clamp(e.opening.offset + far, 0, wall.length - e.width);
  const opening = { ...e.opening, offset: toMillimetre(offset) };
  return resolveOpening({ ...e, opening }, floor.elements);
}
const sameKeys = ['x', 'y', 'width', 'depth', 'rotation', 'roomId'] as const;
/** Nothing about its place has changed. */
export function isInPlace(a: Element, b: Element | undefined): boolean {
  return (
    !!b &&
    sameKeys.every((key) => a[key] === b[key]) &&
    a.opening?.offset === b.opening?.offset &&
    a.opening?.wall === b.opening?.wall
  );
}
/** The strongest pull in reach decides; without one, the element goes in steps. */
function settle(
  axis: Axis,
  raw: Element,
  from: Element,
  { floor, scale }: Ruler,
): { at: number; pulls: Pull[] } {
  if (isExplicitWall(from) && Math.abs(raw[axis] - from[axis]) < 1e-9)
    return { at: from[axis], pulls: [] };
  const pulls = pullsOn(axis, raw, floor, scale);
  const shift = strongestPull(axis, raw, pulls);
  return { pulls, at: shift === undefined ? toStep(raw[axis]) : tidy(raw[axis] + shift) };
}
/** How far the strongest pull in reach moves an element along this axis. */
export function strongestPull(axis: Axis, e: Element, pulls: Pull[]): number | undefined {
  const own = ends(boundsOf(footprint(e)), axis);
  const away = (p: Pull): number => Math.abs(p.at - own[p.part]) / p.reach;
  const rank = (p: Pull): number => away(p) + (p.touches ? 0 : 1);
  const [best] = pulls
    .filter((p): boolean => away(p) < 1)
    .sort((a, b): number => rank(a) - rank(b));
  return best && best.at - own[best.part];
}
const parts: Part[] = ['low', 'mid', 'high'];
/** One guide for every part that lines up: the one to the nearest thing. */
export function guidesOn(axis: Axis, e: Element, pulls: Pull[]): Guide[] {
  const box = boundsOf(footprint(e));
  const [own, side] = [ends(box, axis), ends(box, across[axis])];
  const gap = (p: Pull): number => Math.max(p.from - side.high, side.low - p.to);
  const inLine = pulls
    .filter((p): boolean => Math.abs(p.at - own[p.part]) < 0.002)
    .sort((a, b): number => gap(a) - gap(b));
  return parts.flatMap((part): Guide[] => {
    const near = inLine.find((p): boolean => p.part === part);
    if (!near) return [];
    const [from, to] = [Math.min(side.low, near.from), Math.max(side.high, near.to)];
    return [
      axis === 'x'
        ? { from: { x: near.at, y: from }, to: { x: near.at, y: to } }
        : { from: { x: from, y: near.at }, to: { x: to, y: near.at } },
    ];
  });
}
