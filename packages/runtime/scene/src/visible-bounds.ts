import { Box3, Mesh } from 'three';
import type { Group } from 'three';
import type { BuildingView } from './views';
export function visibleBounds(model: Group, view?: BuildingView): Box3 {
  const bounds = new Box3();
  // Before the first render the groups still carry identity world matrices.
  model.updateWorldMatrix(true, true);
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
