import { roomAt, roomBounds, rotatePoint } from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { wallBands } from '../figures/clearance';
import type { Floor } from '../figures/element-figures';
import { boundsOf, footprint, isSquare, middle } from '../geometry/footprint';
export type Axis = 'x' | 'y';
export type Part = 'low' | 'mid' | 'high';
/** Something that an edge or the middle of a moving element is drawn to. */
export interface Pull {
  part: Part;
  at: number;
  /** Stretch across the axis where that line is. */
  from: number;
  to: number;
  /** It pulls from this close, in metres. */
  reach: number;
  /** Standing against a wall goes before lining up with something. */
  touches?: boolean;
}
/** Low end, middle and high end of a box along one axis. */
export function ends(b: Box, axis: Axis): Record<Part, number> {
  const [low, high] = axis === 'x' ? [b.x, b.right] : [b.y, b.bottom];
  return { low, mid: (low + high) / 2, high };
}
export const across: Record<Axis, Axis> = { x: 'y', y: 'x' };
/** Lines that pull along one axis, for an element that is held over the floor. */
export function pullsOn(axis: Axis, e: Element, floor: Floor, scale: number): Pull[] {
  const line = Math.min(0.12, 7 / scale);
  const touch = Math.min(0.18, 8 / scale);
  const beside = neighbours(e, floor).flatMap((n) => alongside(axis, n, line));
  if (e.kind === 'room') return [...beside, ...houseEdges(axis, floor, touch)];
  const room = roomOf(e, floor.elements);
  const isLoose = isSquare(e) && !e.opening;
  return [
    ...(isLoose ? wallsNear(axis, e, floor, touch) : []),
    ...beside,
    ...(room ? pullsOf(axis, roomBounds(room), line).slice(0, 1) : []),
  ];
}
/** A door belongs to its own room, not to the one behind it. */
function roomOf(e: Element, elements: Element[]): Element | undefined {
  const host = elements.find((r): boolean => r.id === e.opening?.roomId);
  return host ?? roomAt(middle(e), elements);
}
/** Middle first, then the same edges, then edge against edge. */
function pullsOf(axis: Axis, box: Box, reach: number): Pull[] {
  const { low, mid, high } = ends(box, axis);
  const { low: from, high: to } = ends(box, across[axis]);
  const lines: [Part, number][] = [
    ['mid', mid],
    ['low', low],
    ['high', high],
    ['low', high],
    ['high', low],
  ];
  return lines.map(([part, at]) => ({ part, at, from, to, reach }));
}
/** Doors and windows only line up along their wall. */
function alongside(axis: Axis, n: Element, reach: number): Pull[] {
  const box = boundsOf(footprint(n));
  if (!n.opening) return pullsOf(axis, box, reach);
  const own = ends(box, axis);
  const thick = ends(box, across[axis]);
  const isAlong = own.high - own.low > thick.high - thick.low;
  return isAlong ? pullsOf(axis, box, reach).slice(0, 3) : [];
}
/** Outdoors, things further away than this do not matter to each other. */
const NEARBY = 4;
/** Elements of the same sort in the same room, or close by when there is no room. */
function neighbours(e: Element, { elements }: Floor): Element[] {
  const others = elements.filter(
    (o): boolean => o.id !== e.id && o.attachment?.hostId !== e.id && isLike(e, o),
  );
  if (e.kind === 'room') return others;
  const room = roomOf(e, elements);
  const area = room ? roomBounds(room) : boundsOf(footprint(e));
  const margin = room ? 0.3 : NEARBY;
  return others.filter((o): boolean => {
    const { x, y } = middle(o);
    return (
      x > area.x - margin &&
      x < area.right + margin &&
      y > area.y - margin &&
      y < area.bottom + margin
    );
  });
}
function isLike(e: Element, o: Element): boolean {
  if (e.kind === 'room' || o.kind === 'room') return e.kind === o.kind;
  return !!e.architecture === !!o.architecture;
}
/** The faces of walls beside the element. Its back holds on to a wall from further away. */
function wallsNear(axis: Axis, e: Element, floor: Floor, touch: number): Pull[] {
  const own = ends(boundsOf(footprint(e)), across[axis]);
  const back = e.kind === 'furniture' ? backOf(e) : undefined;
  const reach = (part: Part): number =>
    back?.axis === axis && back.part === part ? touch * 1.5 : touch;
  return wallBands(floor.runs, floor.elements).flatMap((band): Pull[] => {
    const box = boundsOf(band);
    const [face, along] = [ends(box, axis), ends(box, across[axis])];
    const [from, to] = [Math.max(own.low, along.low), Math.min(own.high, along.high)];
    if (face.high - face.low > along.high - along.low || from >= to) return [];
    return [
      { part: 'low', at: face.high, from, to, reach: reach('low'), touches: true },
      { part: 'high', at: face.low, from, to, reach: reach('high'), touches: true },
    ];
  });
}
function backOf(e: Element): { axis: Axis; part: Part } {
  const { x, y } = rotatePoint({ x: 0, y: -1 }, e.rotation);
  return Math.abs(x) > Math.abs(y)
    ? { axis: 'x', part: x > 0 ? 'high' : 'low' }
    : { axis: 'y', part: y > 0 ? 'high' : 'low' };
}
function houseEdges(axis: Axis, { building }: Floor, reach: number): Pull[] {
  if (!building) return [];
  const { x, y, width, depth } = building.footprint;
  const box = { x, y, right: x + width, bottom: y + depth };
  return pullsOf(axis, box, reach).slice(1, 3);
}
