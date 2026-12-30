import { memo } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { worldPoint } from '@house/project-model';
import type { Building } from '@house/project-model';
import type { Point } from '@house/scene';
import { castShadow, objectShadow, shownHeight } from '../geometry/shadow';
import { wallOutline } from '../geometry/wall-path';
import type { WallRun } from '../geometry/wall-runs';
/* Each layer is one path, so shadows that overlap never add up to a darker patch. */
/** The plot is a slab lying on the table. */
export function PlotShadow({ building }: { building: Building }): ReactElement {
  const { width, depth } = building.plot;
  return <path className="shade" d={castShadow(box(width, depth), 1.4)} />;
}
/** Trees and other planting shade the garden. */
export const GroundShadows = memo(function GroundShadows({
  plants,
}: {
  plants: Element[];
}): ReactElement {
  const d = plants.map((e) => castShadow(crown(e), e.height ?? 1));
  return <path className="shade" d={d.join('')} />;
});
interface HouseShadowsProps {
  runs: WallRun[];
  objects: Element[];
  structure: Element[];
}
/** Walls, posts and furniture shade the floors, up to the height the plan is cut at. */
export const HouseShadows = memo(function HouseShadows({
  runs,
  objects,
  structure,
}: HouseShadowsProps): ReactElement {
  const walls = runs.map((r) => castShadow(wallOutline(r, runs), r.top));
  const posts = structure.map((e) => castShadow(footprint(e), shownHeight(e)));
  const d = [...walls, ...posts, ...objects.map(objectShadow)].join('');
  return <path className="shade" d={d} />;
});
function box(width: number, depth: number): Point[] {
  return [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: depth },
    { x: 0, y: depth },
  ];
}
function footprint(e: Element): Point[] {
  return box(e.width, e.depth).map((p) => worldPoint(e, p));
}
/** Trees are placed by their centre when they come from the catalogue, by a corner when not. */
function crown(e: Element): Point[] {
  const radius = Math.min(e.width, e.depth) * 0.42;
  const middle =
    e.kind === 'furniture' ? e : worldPoint(e, { x: e.width / 2, y: e.depth / 2 });
  return Array.from({ length: 20 }, (_, i): Point => {
    const angle = (i / 10) * Math.PI;
    return {
      x: middle.x + Math.cos(angle) * radius,
      y: middle.y + Math.sin(angle) * radius,
    };
  });
}
