import { InstancedMesh, BoxGeometry, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
import { proxyOnly } from './proxy-kind';
import { proxyMatrix } from './proxy-transform';
import { levelElevation } from './building-view';
import { disposeObject } from './dispose';
import { visibleInView } from './view-rules';
/** One mesh draws every measured stand-in. A view shows the first `count` of them. */
export function updateProxyLayer(model: Group, state: SpatialViewState): void {
  const all = state.elements.filter(proxyOnly);
  const shown = all.filter((e) => visibleInView(e, state));
  const heights = shown.map((e) => levelElevation(e, state));
  const key = JSON.stringify([all.length, shown, heights]);
  const current = model.getObjectByName('__proxy_layer');
  if (current?.userData['sceneKey'] === key) return;
  const mesh = proxyMesh(model, all.length);
  if (!mesh) return;
  mesh.userData['sceneKey'] = key;
  place(mesh, shown, heights);
}
function place(mesh: InstancedMesh, shown: Element[], heights: number[]): void {
  shown.forEach((e, index): void => {
    mesh.setMatrixAt(index, proxyMatrix(e, heights[index] ?? 0));
  });
  mesh.count = shown.length;
  mesh.userData['ids'] = shown.map((e): string => e.id);
  mesh.userData['indices'] = new Map(
    shown.map((e, index): [string, number] => [e.id, index]),
  );
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingBox();
  mesh.computeBoundingSphere();
}
function proxyMesh(model: Group, capacity: number): InstancedMesh | undefined {
  const current = model.getObjectByName('__proxy_layer');
  if (current instanceof InstancedMesh && current.instanceMatrix.count === capacity)
    return current;
  if (current) {
    model.remove(current);
    disposeObject(current);
  }
  if (capacity === 0) return undefined;
  const mesh = new InstancedMesh(
    new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({ color: 0xc7b999, roughness: 0.8 }),
    capacity,
  );
  mesh.name = '__proxy_layer';
  model.add(mesh);
  return mesh;
}
