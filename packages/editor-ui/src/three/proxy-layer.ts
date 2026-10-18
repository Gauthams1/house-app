import { InstancedMesh, BoxGeometry, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import type { SpatialViewState } from './scene-types';
import { proxyOnly } from './proxy-kind';
import { proxyMatrix, colorProxy } from './proxy-transform';
import { levelElevation } from './building-view';
import { disposeObject } from './dispose';
export function updateProxyLayer(model: Group, state: SpatialViewState): void {
  const elements = state.elements.filter(proxyOnly);
  const key = JSON.stringify([elements, state.selected, state.building?.levels]);
  const current = model.getObjectByName('__proxy_layer');
  if (current?.userData['sceneKey'] === key) return;
  const mesh = prepareProxyLayer(model, elements.length, key);
  if (!mesh) return;
  elements.forEach((e, index): void => {
    mesh.setMatrixAt(index, proxyMatrix(e, levelElevation(e, state)));
    colorProxy(mesh, index, state.selected === e.id);
  });
  installIndices(
    mesh,
    elements.map((e): string => e.id),
  );
  model.add(mesh);
}
function createProxyLayer(count: number, key: string): InstancedMesh {
  const mesh = new InstancedMesh(
    new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }),
    count,
  );
  mesh.name = '__proxy_layer';
  mesh.userData['sceneKey'] = key;
  return mesh;
}
function installIndices(mesh: InstancedMesh, ids: string[]): void {
  mesh.userData['ids'] = ids;
  mesh.userData['indices'] = new Map(
    ids.map((id, index): [string, number] => [id, index]),
  );
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingBox();
  mesh.computeBoundingSphere();
}

function prepareProxyLayer(
  model: Group,
  count: number,
  key: string,
): InstancedMesh | undefined {
  const current = model.getObjectByName('__proxy_layer');
  if (current instanceof InstancedMesh && current.count === count) {
    current.userData['sceneKey'] = key;
    return current;
  }
  if (current) {
    model.remove(current);
    disposeObject(current);
  }
  return count > 0 ? createProxyLayer(count, key) : undefined;
}
