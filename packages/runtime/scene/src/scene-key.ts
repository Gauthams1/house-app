import { openingLevel } from '@house/project-model';
import { ownedWallParts } from './meshes/owned-wall-parts';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
export function sceneKey(element: Element, state: SpatialViewState): string {
  const openings = (state.allElements ?? state.elements).filter(
    (e): boolean =>
      e.opening?.roomId === element.id ||
      e.opening?.destinationId === element.id ||
      e.opening?.hostWallId === element.id,
  );
  return JSON.stringify([
    element,
    state.mode === 'move' && state.selected === element.id,
    state.textureRepeat,
    openings,
    wallDependencies(element, state),
    element.kind === 'room'
      ? ownedWallParts(element, state.allElements ?? state.elements)
      : undefined,
    state.building?.levels.find((l): boolean => l.id === (element.levelId ?? 'G')),
    state.building?.levels.find((l): boolean => l.id === element.circulation?.to),
    (state.allElements ?? state.elements).filter(
      (e): boolean =>
        (!!e.circulation && openingLevel(e, state.building) === element.levelId) ||
        (e.kind === 'void' && e.roomId === element.id),
    ),
  ]);
}

function wallDependencies(element: Element, state: SpatialViewState): unknown {
  return element.architecture?.type === 'wall'
    ? (state.allElements ?? state.elements)
        .filter((r) => Object.values(r.wallBindings ?? {}).includes(element.id))
        .map((r) => [r.id, r.finishes])
    : undefined;
}
