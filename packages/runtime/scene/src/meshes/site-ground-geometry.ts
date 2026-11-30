import { Shape, Path, ShapeGeometry } from 'three';
import type { SpatialViewState } from '../scene-types';

import { worldPoint, clipRoomPolygon } from '@house/project-model';
export interface Point {
  x: number;
  y: number;
}
/** Plan polygons (plot-clipped) where a ramp, with its landings, cuts through the ground. */
export function rampCuts(state: SpatialViewState): Point[][] {
  const plot = state.building?.plot ?? { width: 1, depth: 1 };
  const ramps = (state.allElements ?? state.elements).filter((e) => e.kind === 'ramp');
  return ramps
    .map((ramp) => {
      const landing = ramp.circulation?.landing ?? 1.2;
      const corners = [
        { x: 0, y: -landing },
        { x: ramp.width, y: -landing },
        { x: ramp.width, y: ramp.depth + landing },
        { x: 0, y: ramp.depth + landing },
      ];
      return clipRoomPolygon(
        corners.map((point) => worldPoint(ramp, point)),
        plot,
      );
    })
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
function hole(points: Point[]): Path {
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
