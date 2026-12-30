import { traitsOf } from '../element-schema';
import { validArchitecture } from '../architecture-validation';
import { roomsFit } from './building-spaces';
import type { Building } from './building-schema';
import type { ModelElement } from '../element-schema';
/** A house may stand on the line of a setback, also where binary fractions miss it. */
const EPSILON = 1e-6;
export function footprintFits(building: Building): boolean {
  const { plot: p, footprint: f } = building;
  return (
    f.x >= p.left - EPSILON &&
    f.y >= p.front - EPSILON &&
    f.x + f.width <= p.width - p.right + EPSILON &&
    f.y + f.depth <= p.depth - p.rear + EPSILON
  );
}
export function validBuilding(
  building: Building | undefined,
  elements: ModelElement[],
): boolean {
  if (!building) return validLegacyElements(elements);
  const levels = building.levels;
  return (
    footprintFits(building) &&
    elements.every((e): boolean => validArchitecture(e, elements, building)) &&
    roomsFit(building, elements) &&
    new Set(levels.map((l): string => l.id)).size === levels.length &&
    new Set(levels.map((l): number => l.elevation)).size === levels.length &&
    validLevels(building) &&
    validElevations(building) &&
    elements.every((e): boolean => validElementLevel(e, elements, building))
  );
}
function validElementLevel(
  e: ModelElement,
  all: ModelElement[],
  building: Building,
): boolean {
  const levelId = e.levelId ?? 'G';
  const hostId = e.opening?.roomId ?? e.roomId;
  const host = all.find((item): boolean => item.id === hostId);
  return (
    building.levels.some((l): boolean => l.id === levelId) &&
    (!host || (host.levelId ?? 'G') === levelId) &&
    validCirculation(e, building)
  );
}
function validCirculation(e: ModelElement, building: Building): boolean {
  const vertical = traitsOf(e).vertical;
  if (!e.circulation) return !vertical;
  if (!vertical) return false;
  const { from, to } = e.circulation;
  const a = building.levels.find((l): boolean => l.id === from);
  const b = building.levels.find((l): boolean => l.id === to);
  if (!a || !b) return false;
  const sorted = [...building.levels].sort((x, y): number => x.elevation - y.elevation);
  if (
    Math.abs(
      sorted.findIndex((l): boolean => l.id === from) -
        sorted.findIndex((l): boolean => l.id === to),
    ) !== 1
  )
    return false;
  return from !== to && (e.levelId ?? 'G') === from && a.elevation !== b.elevation;
}

function validLevels(building: Building): boolean {
  const ground = building.levels.filter((l): boolean => l.kind === 'ground');
  return ground.length === 1 && ground[0]?.id === 'G' && ground[0].elevation === 0;
}

function validLegacyElements(elements: ModelElement[]): boolean {
  return elements.every(
    (e): boolean => !e.levelId && !e.circulation && validArchitecture(e, elements),
  );
}

function validElevations(b: Building): boolean {
  return (
    b.levels.every((l): boolean => l.kind !== 'basement' || l.elevation < 0) &&
    b.levels.every((l): boolean => l.kind !== 'upper' || l.elevation > 0)
  );
}
