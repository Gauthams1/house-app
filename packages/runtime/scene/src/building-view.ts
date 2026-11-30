import { elementOffset } from '@house/project-model';
import { architectureVisibility, sectionMaterial } from './architecture-view';
import { Mesh, MeshStandardMaterial } from 'three';
import type { Group, Object3D } from 'three';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
const views = new WeakMap<Group, { element: Element; state: SpatialViewState }>();
const originals = new WeakMap<
  MeshStandardMaterial,
  { opacity: number; transparent: boolean; depthWrite: boolean }
>();
export function refreshBuildingView(group: Group): void {
  const view = views.get(group);
  if (view) applyBuildingView(group, view.element, view.state);
}
export function levelElevation(element: Element, state: SpatialViewState): number {
  return (
    state.building?.levels.find((l): boolean => l.id === (element.levelId ?? 'G'))
      ?.elevation ?? 0
  );
}
export function applyBuildingView(
  group: Group,
  element: Element,
  state: SpatialViewState,
): void {
  views.set(group, { element, state });
  group.position.y = levelElevation(element, state) + elementOffset(element);
  architectureVisibility(group, element, state);
  group.userData['elevation'] = group.position.y;
  group.traverse((child): void => {
    if (!(child instanceof Mesh)) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) applyMaterial(material, child, state);
  });
}
function applyMaterial(
  material: unknown,
  child: Object3D,
  state: SpatialViewState,
): void {
  if (!(material instanceof MeshStandardMaterial)) return;
  restoreMaterial(material);
  sectionMaterial(material, state);
  if (!child.userData['wall']) return;
  child.visible = state.buildingView !== 'interior';
  if (state.buildingView === 'cutaway') {
    if (!material.transparent) material.needsUpdate = true;
    material.transparent = true;
    material.opacity = 0.35;
    material.depthWrite = false;
  }
}

function restoreMaterial(material: MeshStandardMaterial): void {
  const original = originals.get(material) ?? {
    opacity: material.opacity,
    transparent: material.transparent,
    depthWrite: material.depthWrite,
  };
  originals.set(material, original);
  if (material.transparent !== original.transparent) material.needsUpdate = true;
  Object.assign(material, original);
}
