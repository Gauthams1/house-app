import { isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { Point } from '@house/scene';
import { outlinePoints } from '../geometry/outline-points';
import { UNITS } from '../plan-camera';
import type { FloorFinish } from '../shapes/floor-finish';
import { inside, mm, onPaper, placePath } from './placement';
import type { Placement } from './placement';
/** One line or area of a drawing. */
export interface FlatShape {
  /** Class names of the shape and of the groups around it: they say what it stands for. */
  roles: string[];
  /** Path in drawing units, seen from `place`. */
  d: string;
  place: Placement;
  /** Floor finish that fills it. */
  finish?: FloorFinish | undefined;
}
interface Props {
  className?: string;
  transform?: string;
  d?: string;
  fill?: string;
  children?: ReactNode;
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
}
type Draw = (props: Props) => ReactNode;
/**
 * Reads what the shapes of the plan draw, without a page: a React element is plain data,
 * and these shapes are pure functions of the model. So the sheet and the screen can never
 * show different walls, doors or furniture.
 */
export function flatShapes(
  node: ReactNode,
  place: Placement,
  around: string[] = [],
): FlatShape[] {
  if (Array.isArray(node))
    return node.flatMap((n: ReactNode) => flatShapes(n, place, around));
  return isValidElement<Props>(node) ? flatElement(node, place, around) : [];
}
function flatElement(
  { type, props }: ReactElement<Props>,
  place: Placement,
  around: string[],
): FlatShape[] {
  const draw = component(type);
  if (draw) return flatShapes(draw(props), place, around);
  const { className = '', transform = '', fill = '', children } = props;
  const roles = [...around, ...className.split(' ')];
  const d = type === 'rect' ? rectPath(props) : props.d;
  if (d === undefined) return flatShapes(children, inside(place, transform), roles);
  return [{ roles, d, place, finish: finishOf(fill) }];
}
/** The shape as a path in millimetres. */
export function written({ d, place }: FlatShape): string {
  return placePath(d, place);
}
/** Corners of a closed shape in millimetres, with its curves cut into short lines. */
export function cornersOf({ d, place }: FlatShape): Point[][] {
  return outlinePoints(d).map((shape) =>
    shape.map((p) => onPaper(place, { x: p.x / UNITS, y: p.y / UNITS })),
  );
}
/** Size of a rectangle in drawing units. */
export function sizeOf({ d }: FlatShape): { width: number; depth: number } {
  const corners = outlinePoints(d).flat();
  const [xs, ys] = [corners.map((p) => p.x), corners.map((p) => p.y)];
  return {
    width: Math.max(...xs) - Math.min(...xs),
    depth: Math.max(...ys) - Math.min(...ys),
  };
}
/** The function behind a component, also when it is wrapped in `memo`. */
function component(type: unknown): Draw | undefined {
  if (typeof type === 'function') return type as Draw;
  if (typeof type === 'object' && type && 'type' in type) return component(type.type);
  return undefined;
}
function rectPath({ x = 0, y = 0, width = 0, height = 0 }: Props): string {
  const [left, top] = [Number(x), Number(y)];
  const [right, bottom] = [left + Number(width), top + Number(height)];
  const corner = (px: number, py: number): string => `${mm(px)} ${mm(py)}`;
  return `M${corner(left, top)}L${corner(right, top)}L${corner(right, bottom)}L${corner(left, bottom)}z`;
}
/** Floors are filled with a pattern named after their finish. */
function finishOf(fill: string): FloorFinish | undefined {
  return /hatch-(\w+)/.exec(fill)?.[1] as FloorFinish | undefined;
}
