import { assetCatalog } from '@house/asset-catalog';
import type { ModelElement } from '../element-schema';
import type { ProjectFile } from '../project-file';
import { isPlacedObject, objectBox, plotOverflow } from './placement-bounds';
import type { Box } from './placement-bounds';
import { roomBounds } from './building-spaces';
import type { Building } from './building-schema';
export interface IssueDraft {
  code: string;
  message: string;
}
const EPSILON = 1e-6;
const m = (n: number): string => n.toFixed(2).replace(/^-0\.00$/, '0.00');
const span = (b: Box): string =>
  `x ${m(b.x)}–${m(b.right)} m, y ${m(b.y)}–${m(b.bottom)} m`;
const isVehicle = (e: ModelElement): boolean =>
  assetCatalog.find((a): boolean => a.id === e.assetId)?.category === 'Vehicles';
const isVegetation = (e: ModelElement): boolean =>
  assetCatalog.find((a): boolean => a.id === e.assetId)?.category === 'Vegetation';
function inside(inner: Box, outer: Box): boolean {
  return (
    inner.x >= outer.x - EPSILON &&
    inner.y >= outer.y - EPSILON &&
    inner.right <= outer.right + EPSILON &&
    inner.bottom <= outer.bottom + EPSILON
  );
}
function overlaps(a: Box, b: Box): boolean {
  return (
    a.x < b.right - EPSILON &&
    b.x < a.right - EPSILON &&
    a.y < b.bottom - EPSILON &&
    b.y < a.bottom - EPSILON
  );
}
function footprintBox(b: Building): Box {
  const f = b.footprint;
  return { x: f.x, y: f.y, right: f.x + f.width, bottom: f.y + f.depth };
}
function buildableBox(b: Building): Box {
  const p = b.plot;
  return { x: p.left, y: p.front, right: p.width - p.right, bottom: p.depth - p.rear };
}
function placement(e: ModelElement, box: Box, b: Building): IssueDraft[] {
  const level = b.levels.find((l): boolean => l.id === (e.levelId ?? 'G'));
  const outside = plotOverflow(box, b.plot) > EPSILON;
  const outsidePlot: IssueDraft[] = outside
    ? [
        {
          code: 'object-outside-plot',
          message: `${e.name} extends outside the plot (${span(box)}); the plot is ${m(b.plot.width)} × ${m(b.plot.depth)} m.`,
        },
      ]
    : [];
  if (isVehicle(e) && level?.kind === 'ground')
    return [
      ...outsidePlot,
      ...(inside(box, buildableBox(b))
        ? []
        : [
            {
              code: 'vehicle-in-setback',
              message: `${e.name} overlaps a setback (${span(box)}); the buildable area is ${span(buildableBox(b))}. Setback rules vary by authority.`,
            },
          ]),
    ];
  if (outside || isVegetation(e) || inside(box, footprintBox(b))) return outsidePlot;
  return [
    {
      code: 'object-outside-footprint',
      message: `${e.name} lies outside the building footprint (${span(box)}); the footprint is ${span(footprintBox(b))}.`,
    },
  ];
}
function crossing(e: ModelElement, box: Box, file: ProjectFile): IssueDraft | undefined {
  if (!e.circulation) return undefined;
  const rooms = file.elements.filter(
    (r): boolean => r.kind === 'room' && (r.levelId ?? 'G') === (e.levelId ?? 'G'),
  );
  const room = rooms.find((r): boolean => {
    const rb = roomBounds(r);
    return overlaps(box, rb) && !inside(box, rb);
  });
  return room
    ? {
        code: 'circulation-crosses-room',
        message: `${e.name} straddles the boundary of ${room.name} (${room.id}); place it fully inside a room or clear of rooms.`,
      }
    : undefined;
}
/** Placement advisories for freely placed objects; needs a building for plot bounds. */
export function objectIssues(e: ModelElement, file: ProjectFile): IssueDraft[] {
  const building = file.building;
  if (!building || !isPlacedObject(e)) return [];
  const box = objectBox(e);
  return [...placement(e, box, building), crossing(e, box, file)].filter(
    (d): d is IssueDraft => d !== undefined,
  );
}
