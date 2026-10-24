import { Box3, Vector3 } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
export function renderAssetElement(e: Element): Element {
  return e.architecture?.type === 'planting' && !e.assetId
    ? { ...e, assetId: 'LAND-TREE-001' }
    : e;
}
export function normalizePlanting(group: Group, e: Element): void {
  group.rotation.y =
    Array.from(e.id).reduce((hash, char) => hash + char.charCodeAt(0), 0) * 2.399963;
  const size = new Box3().setFromObject(group).getSize(new Vector3());
  group.scale.setScalar(
    Math.min(
      e.width / Math.max(size.x, 0.001),
      e.depth / Math.max(size.z, 0.001),
      (e.height ?? 3) / Math.max(size.y, 0.001),
    ),
  );
  const bounds = new Box3().setFromObject(group),
    centre = bounds.getCenter(new Vector3());
  group.position.set(e.width / 2 - centre.x, -bounds.min.y, e.depth / 2 - centre.z);
}
