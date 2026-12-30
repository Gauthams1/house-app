import { elementOffset } from '@house/project-model';
import { Mesh, MeshStandardMaterial, Plane, PointLight, Vector3 } from 'three';
import type { Group, Object3D } from 'three';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
import { outerWall } from './meshes/interior-walls';
import { arrives, floorLift, followsFloor, sectionAt, visibleInView } from './view-rules';
const views = new WeakMap<Group, { element: Element; state: SpatialViewState }>();
const originals = new WeakMap<
  MeshStandardMaterial,
  { opacity: number; transparent: boolean; depthWrite: boolean }
>();
export function refreshBuildingView(group: Group): void {
  const view = views.get(group);
  if (view) applyBuildingView(group, view.element, view.state);
}
/** Height of the element's floor in the picture: floors stand apart in Whole house. */
export function levelElevation(element: Element, state: SpatialViewState): number {
  const level = state.building?.levels.find((l) => l.id === (element.levelId ?? 'G'));
  return (level?.elevation ?? 0) + floorLift(element, state);
}
export function sectionPlane(state: SpatialViewState): Plane | undefined {
  if (state.buildingView !== 'section') return undefined;
  return new Plane(new Vector3(-1, 0, 0), sectionAt(state));
}
/** Puts an element where it belongs and shows what the view shows of it. */
export function applyBuildingView(
  group: Group,
  element: Element,
  state: SpatialViewState,
): void {
  views.set(group, { element, state });
  const elevation = levelElevation(element, state) + elementOffset(element);
  group.position.set(element.x, elevation, element.y);
  group.rotation.y = (-element.rotation * Math.PI) / 180;
  const shown = visibleInView(element, state);
  group.visible = shown;
  Object.assign(group.userData, {
    elevation,
    inView: shown,
    passing: followsFloor(state) && arrives(element, state),
  });
  cutObject(group, state);
  if (element.architecture?.type === 'light') dimLamp(group, shown);
}
/**
 * A lamp that the view leaves out goes dark. Its light stays in the scene: with another
 * number of lights every material would be prepared again.
 */
function dimLamp(group: Group, shown: boolean): void {
  group.visible = true;
  group.traverse((child): void => {
    if (child instanceof Mesh) child.visible = shown;
    if (!(child instanceof PointLight)) return;
    const full = (child.userData['full'] ??= child.intensity) as number;
    child.intensity = shown ? full : 0;
  });
}
export function cutObject(object: Object3D | undefined, state: SpatialViewState): void {
  const cut = sectionPlane(state);
  object?.traverse((child): void => {
    if (!(child instanceof Mesh)) return;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials)
      if (material instanceof MeshStandardMaterial)
        applyMaterial(material, child, { view: state.buildingView, cut });
  });
}
function applyMaterial(
  material: MeshStandardMaterial,
  child: Object3D,
  { view, cut }: { view: SpatialViewState['buildingView']; cut: Plane | undefined },
): void {
  restoreMaterial(material);
  if (Boolean(material.clippingPlanes?.length) !== Boolean(cut))
    material.needsUpdate = true;
  material.clippingPlanes = cut ? [cut] : null;
  if (cut) material.clipShadows = true;
  if (!child.userData['wall']) return;
  child.visible = view !== 'interior' || !outerWall(child);
  if (view !== 'cutaway') return;
  if (!material.transparent) material.needsUpdate = true;
  Object.assign(material, { transparent: true, opacity: 0.35, depthWrite: false });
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
