import { memo } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { castShadow, objectShadow, plantShadow, postShadow } from '../geometry/shadow';
import { wallOutline } from '../geometry/wall-path';
import type { WallRun } from '../geometry/wall-runs';
/* Each layer is one path, so shadows that overlap never add up to a darker patch. */
/** The plot is a slab lying on the table. */
export function PlotShadow({ building }: { building: Building }): ReactElement {
  const { width, depth } = building.plot;
  const corners = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: depth },
    { x: 0, y: depth },
  ];
  return <path className="shade" d={castShadow(corners, 1.4)} />;
}
/** Trees and other planting shade the garden. */
export const GroundShadows = memo(function GroundShadows({
  plants,
}: {
  plants: Element[];
}): ReactElement {
  return <path className="shade" d={plants.map(plantShadow).join('')} />;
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
  const shadows = [...walls, ...structure.map(postShadow), ...objects.map(objectShadow)];
  return <path className="shade" d={shadows.join('')} />;
});
