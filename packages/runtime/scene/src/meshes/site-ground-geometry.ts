import {
  BufferGeometry,
  Float32BufferAttribute,
  Path,
  Shape,
  ShapeGeometry,
} from 'three';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from '../scene-types';
import { circulationMetrics, clipRoomPolygon, worldPoint } from '@house/project-model';
export interface Point {
  x: number;
  y: number;
}
type Ring = Point[];
const landingOf = (e: Element): number => e.circulation?.landing ?? 1.2;
function outline(e: Element, before = 0, after = 0): Ring {
  return [
    { x: 0, y: -before },
    { x: e.width, y: -before },
    { x: e.width, y: e.depth + after },
    { x: 0, y: e.depth + after },
  ].map((point) => worldPoint(e, point));
}
/** Plan polygons (plot-clipped) where a ramp, with its landings, cuts through the ground. */
export function rampCuts(state: SpatialViewState): Ring[] {
  const plot = state.building?.plot ?? { width: 1, depth: 1 };
  return state.elements
    .filter((e) => e.kind === 'ramp')
    .map((e) => clipRoomPolygon(outline(e, landingOf(e), landingOf(e)), plot))
    .filter((points) => points.length > 2);
}
export function siteGroundGeometry(state: SpatialViewState): ShapeGeometry {
  const plot = state.building?.plot ?? { width: 1, depth: 1 };
  const shape = plotShape(plot);
  for (const points of rampCuts(state)) shape.holes.push(hole(points));
  const geometry = new ShapeGeometry(shape);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}
function hole(points: Ring): Path {
  const path = new Path();
  [...points].reverse().forEach((p, index): void => {
    if (index === 0) path.moveTo(p.x, p.y);
    else path.lineTo(p.x, p.y);
  });
  path.closePath();
  return path;
}

function plotShape(plot: { width: number; depth: number }): Shape {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.lineTo(plot.width, 0);
  shape.lineTo(plot.width, plot.depth);
  shape.lineTo(0, plot.depth);
  shape.closePath();
  return shape;
}
/** A piece of the pit: its outline and how deep it is at a point, both on the plan. */
interface Pit {
  ring: Ring;
  floor: (at: Point) => number;
}
/** Length of one piece of wall. Short pieces follow the slope and stop at openings. */
const PIECE = 0.5;
/**
 * Earth walls around ramps and the drives they lead to, seen from inside only. Without
 * them you look through the cut in the ground at the table behind it.
 */
export function pitGeometry(state: SpatialViewState): BufferGeometry | undefined {
  const pits = pitsOf(state);
  const rooms = state.elements
    .filter((e) => e.kind === 'room' && elevationOf(e, state) < 0)
    .map((e) => outline(e));
  const position = pits.flatMap((pit) => {
    const others = [...pits.filter((p) => p !== pit).map((p) => p.ring), ...rooms];
    return pit.ring.flatMap((from, i) =>
      wall(pit, [from, pit.ring[(i + 1) % pit.ring.length] ?? from], others),
    );
  });
  if (position.length === 0) return undefined;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  const uv = position.flatMap((x, i) =>
    i % 3 === 0 ? [x + (position[i + 2] ?? 0), position[i + 1] ?? 0] : [],
  );
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  return geometry;
}
function pitsOf(state: SpatialViewState): Pit[] {
  const ramps = state.elements.filter((e) => e.kind === 'ramp');
  if (ramps.length === 0) return [];
  const drives = state.elements.filter(
    (e) => e.architecture?.type === 'apron' && elevationOf(e, state) < 0,
  );
  return [
    ...ramps.map((e): Pit => {
      const { rise } = circulationMetrics(e, state);
      const base = elevationOf(e, state);
      return {
        ring: outline(e, landingOf(e), landingOf(e)),
        floor: (at) => base + rise * Math.min(1, Math.max(0, along(e, at) / e.depth)),
      };
    }),
    ...drives.map((e): Pit => ({
      ring: outline(e),
      floor: () => elevationOf(e, state),
    })),
  ];
}
function along(e: Element, at: Point): number {
  const angle = (e.rotation * Math.PI) / 180;
  return (at.y - e.y) * Math.cos(angle) - (at.x - e.x) * Math.sin(angle);
}
function elevationOf(e: Element, state: SpatialViewState): number {
  const level = state.building?.levels.find((l) => l.id === (e.levelId ?? 'G'));
  return level?.elevation ?? 0;
}
function wall(pit: Pit, [from, to]: [Point, Point], others: Ring[]): number[] {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const count = Math.max(1, Math.ceil(length / PIECE));
  const [dx, dy] = [(to.x - from.x) / count, (to.y - from.y) / count];
  const out = { x: (dy * count) / length, y: (-dx * count) / length };
  const at = (n: number, away: number): Point => ({
    x: from.x + dx * n + out.x * away,
    y: from.y + dy * n + out.y * away,
  });
  return Array.from({ length: count }, (_, n) =>
    others.some((ring) => inside(ring, at(n + 0.5, 0.1)))
      ? []
      : quad([at(n, 0.02), at(n + 1, 0.02)], pit),
  ).flat();
}
/** Two triangles from the ground down to the floor of the pit; the ground lies at 0. */
function quad([a, b]: [Point, Point], pit: Pit): number[] {
  const [topA, topB] = [a, b].map((p) => [p.x, 0, p.y]);
  const [lowA, lowB] = [a, b].map((p) => [p.x, Math.min(0, pit.floor(p)), p.y]);
  return [topA, lowA, topB, topB, lowA, lowB].flatMap((p) => p ?? []);
}
export function inside(ring: Ring, p: Point): boolean {
  let hit = false;
  ring.forEach((a, i): void => {
    const b = ring[(i + ring.length - 1) % ring.length] ?? a;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
      hit = !hit;
  });
  return hit;
}
