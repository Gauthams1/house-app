import { Box3, Mesh } from 'three';
import type { Group } from 'three';
import type { BuildingView } from '../BuildingViewControls';
export function visibleBounds(model: Group, view?: BuildingView): Box3 {
  const bounds = new Box3();
  for (const group of model.children) {
    if (
      !group.visible ||
      (view !== 'site' && view !== 'stacked' && group.userData['site'])
    )
      continue;
    group.traverseVisible((child) => {
      if (child instanceof Mesh) bounds.union(new Box3().setFromObject(child));
    });
  }
  return bounds;
}
