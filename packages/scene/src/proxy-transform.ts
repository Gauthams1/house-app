import { Matrix4, Vector3, Quaternion, Euler, Color, InstancedMesh } from 'three';
import type { Object3D } from 'three';
import type { Element } from '@house/editor-state';
export function proxyMatrix(e: Element, elevation: number): Matrix4 {
  const height = e.height ?? 0.8;
  return new Matrix4().compose(
    new Vector3(e.x, elevation + height / 2, e.y),
    new Quaternion().setFromEuler(new Euler(0, (-e.rotation * Math.PI) / 180, 0)),
    new Vector3(e.width, height, e.depth),
  );
}
export function colorProxy(mesh: InstancedMesh, index: number, selected: boolean): void {
  mesh.setColorAt(index, new Color(selected ? 0x8baa84 : 0xc7b999));
}
export function previewProxy(model: Object3D, element: Element, elevation: number): void {
  const mesh = model.getObjectByName('__proxy_layer') as InstancedMesh | undefined;
  const indices = mesh?.userData['indices'] as Map<string, number> | undefined;
  const index = indices?.get(element.id);
  if (!mesh || index === undefined) return;
  const matrix = proxyMatrix(element, elevation);
  const current = new Matrix4();
  mesh.getMatrixAt(index, current);
  if (current.equals(matrix)) return;
  mesh.setMatrixAt(index, matrix);
  mesh.instanceMatrix.needsUpdate = true;
}

export function refreshProxyBounds(model: Object3D): void {
  const mesh = model.getObjectByName('__proxy_layer');
  if (mesh instanceof InstancedMesh) mesh.computeBoundingSphere();
}
