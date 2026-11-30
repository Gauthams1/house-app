import { Plane, Vector3, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
export function architectureVisibility(
  group: Group,
  e: Element,
  state: SpatialViewState,
): void {
  group.visible = true;
  const type = e.architecture?.type;
  const view = state.buildingView;
  if (['cutaway', 'interior', 'section'].includes(view ?? '') && type)
    group.visible = ![
      'roof',
      'canopy',
      'parapet',
      'solar',
      'lawn',
      'boundary',
      'retaining',
    ].includes(type);
  if (view === 'roof')
    group.visible = !!type && ['roof', 'parapet', 'solar'].includes(type);
}
export function sectionMaterial(
  material: MeshStandardMaterial,
  state: SpatialViewState,
): void {
  const hadClipping = Boolean(material.clippingPlanes?.length);
  material.clippingPlanes = null;
  if (hadClipping !== (state.buildingView === 'section')) material.needsUpdate = true;
  if (state.buildingView !== 'section') return;
  const f = state.building?.footprint;
  material.clippingPlanes = [
    new Plane(new Vector3(-1, 0, 0), (f?.x ?? 0) + (f?.width ?? 16) / 2),
  ];
  material.clipShadows = true;
}
