import { openingLevel } from '@house/project-model';
import { builtWallParts } from './meshes/owned-wall-parts';
import { slabDepth } from './meshes/slab-mesh';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
/** Everything the shape of an element depends on. The same key means the same shape. */
export function sceneKey(element: Element, state: SpatialViewState): string {
  const openings = state.elements.filter(
    (e): boolean =>
      e.opening?.roomId === element.id ||
      e.opening?.destinationId === element.id ||
      e.opening?.hostWallId === element.id,
  );
  return JSON.stringify([
    freeStanding(element) ? { ...element, x: 0, y: 0, rotation: 0, roomId: '' } : element,
    state.textureRepeat,
    openings,
    wallDependencies(element, state),
    element.kind === 'room' ? roomShape(element, state) : undefined,
    state.building?.levels.find((l): boolean => l.id === (element.levelId ?? 'G')),
    state.building?.levels.find((l): boolean => l.id === element.circulation?.to),
    state.elements.filter(
      (e): boolean =>
        (!!e.circulation && openingLevel(e, state.building) === element.levelId) ||
        (e.kind === 'void' && e.roomId === element.id),
    ),
  ]);
}
function roomShape(room: Element, { elements, building }: SpatialViewState): unknown {
  return [builtWallParts(room, elements), slabDepth(room, elements, building)];
}
/** Furniture keeps its shape wherever it stands, so a move does not build it again. */
function freeStanding(element: Element): boolean {
  return element.kind === 'furniture';
}
function wallDependencies(element: Element, state: SpatialViewState): unknown {
  return element.architecture?.type === 'wall'
    ? state.elements
        .filter((r) => Object.values(r.wallBindings ?? {}).includes(element.id))
        .map((r) => [r.id, r.finishes])
    : undefined;
}
