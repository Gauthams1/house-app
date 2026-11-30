import { BufferGeometry, Float32BufferAttribute } from 'three';
import type { SpatialViewState } from '../scene-types';
import { rampCuts, siteGroundGeometry } from './site-ground-geometry';
import type { Point } from './site-ground-geometry';

export interface PlanRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
/** Peak ground displacement in metres at undulation 1. */
export const TERRAIN_RELIEF = 0.25;
const CLEAR = 1;
const BLEND = 7;

function noise(x: number, y: number): number {
  return (
    Math.sin(x * 0.21 + 1.3) * Math.sin(y * 0.17 + 0.4) * 0.5 +
    Math.sin(x * 0.09 + y * 0.13 + 2.1) * 0.35 +
    Math.sin(x * 0.33 - y * 0.27) * 0.15
  );
}
function distanceTo(rect: PlanRect, x: number, y: number): number {
  const dx = Math.max(rect.x0 - x, 0, x - rect.x1);
  const dy = Math.max(rect.y0 - y, 0, y - rect.y1);
  return Math.hypot(dx, dy);
}
function mask(zones: readonly PlanRect[], x: number, y: number): number {
  const near = Math.min(...zones.map((zone) => distanceTo(zone, x, y)));
  const t = Math.min(1, Math.max(0, (near - CLEAR) / BLEND));
  return t * t * (3 - 2 * t);
}
/** Deterministic gentle ground height, exactly 0 within CLEAR metres of every flat zone. */
export function terrainHeight(
  amplitude: number,
  zones: readonly PlanRect[],
  x: number,
  y: number,
): number {
  if (amplitude <= 0) return 0;
  return noise(x, y) * TERRAIN_RELIEF * amplitude * mask(zones, x, y) + 0;
}

const CELL = 0.5;
const MAX_SEGMENTS = 96;

function bounds(points: Point[]): PlanRect {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return {
    x0: Math.min(...xs),
    y0: Math.min(...ys),
    x1: Math.max(...xs),
    y1: Math.max(...ys),
  };
}
/** Plan rectangles that stay flat: the building footprint and every ramp cut. */
export function flatZones(state: SpatialViewState): PlanRect[] {
  const f = state.building?.footprint;
  const zones = rampCuts(state).map(bounds);
  if (f) zones.push({ x0: f.x, y0: f.y, x1: f.x + f.width, y1: f.y + f.depth });
  return zones;
}
function inside(poly: Point[], p: Point): boolean {
  let hit = false;
  poly.forEach((a, i): void => {
    const b = poly[(i + poly.length - 1) % poly.length] ?? a;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
      hit = !hit;
  });
  return hit;
}
interface Cell {
  x: number;
  y: number;
  dx: number;
  dy: number;
}
function cellCut(cuts: Point[][], cell: Cell): boolean {
  const { x, y, dx, dy } = cell;
  const probes = [
    { x, y },
    { x: x + dx, y },
    { x, y: y + dy },
    { x: x + dx, y: y + dy },
    { x: x + dx / 2, y: y + dy / 2 },
  ];
  return cuts.some((poly) => probes.some((p) => inside(poly, p)));
}
function segments(size: number): number {
  return Math.min(MAX_SEGMENTS, Math.max(4, Math.ceil(size / CELL)));
}
function heightField(state: SpatialViewState): (x: number, y: number) => number {
  const amplitude = state.building?.site?.terrain?.undulation ?? 0;
  const zones = flatZones(state);
  return (x, y): number => terrainHeight(amplitude, zones, x, y);
}
function gridVertices(state: SpatialViewState, nx: number, nz: number): BufferGeometry {
  const plot = state.building?.plot ?? { width: 1, depth: 1 };
  const height = heightField(state);
  const position: number[] = [];
  for (let j = 0; j <= nz; j += 1) {
    for (let i = 0; i <= nx; i += 1) {
      const x = (i / nx) * plot.width;
      const y = (j / nz) * plot.depth;
      position.push(x, height(x, y), y);
    }
  }
  return attributes(position);
}
function attributes(position: number[]): BufferGeometry {
  const uv = position.filter((_, k) => k % 3 !== 1);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return geometry;
}
/** Subdivided plot grid with deterministic undulation, cut open under ramps. */
export function terrainGeometry(state: SpatialViewState): BufferGeometry {
  const plot = state.building?.plot ?? { width: 1, depth: 1 };
  const [nx, nz] = [segments(plot.width), segments(plot.depth)];
  const geometry = gridVertices(state, nx, nz);
  geometry.setIndex(gridIndex(nx, nz, plot, rampCuts(state)));
  geometry.computeVertexNormals();
  return geometry;
}
function gridIndex(
  nx: number,
  nz: number,
  plot: { width: number; depth: number },
  cuts: Point[][],
): number[] {
  const index: number[] = [];
  const [dx, dy] = [plot.width / nx, plot.depth / nz];
  for (let j = 0; j < nz; j += 1) {
    for (let i = 0; i < nx; i += 1) {
      if (cellCut(cuts, { x: i * dx, y: j * dy, dx, dy })) continue;
      const a = j * (nx + 1) + i;
      const c = a + nx + 1;
      index.push(a, c, a + 1, a + 1, c, c + 1);
    }
  }
  return index;
}
/** Flat plot shape, or the subdivided undulating grid when terrain undulation is set. */
export function groundGeometry(state: SpatialViewState): BufferGeometry {
  const undulation = state.building?.site?.terrain?.undulation ?? 0;
  return undulation > 0 ? terrainGeometry(state) : siteGroundGeometry(state);
}
