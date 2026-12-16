import { releaseGeometry } from './geometry-ownership';
import { releaseTextures } from './surfaces/texture-ownership';
import { Mesh, Line, Points, InstancedMesh } from 'three';
import type { Object3D, Material, BufferGeometry } from 'three';
function disposeMaterial(material: Material): void {
  releaseTextures(material);
  material.dispose();
}
export function disposeObject(object: Object3D): void {
  object.traverse((child): void => {
    if (!(child instanceof Mesh || child instanceof Line || child instanceof Points))
      return;
    if (child instanceof InstancedMesh) child.dispose();
    releaseGeometry(child.geometry as BufferGeometry);
    const materials = Array.isArray(child.material)
      ? (child.material as Material[])
      : [child.material as Material];
    materials.forEach(disposeMaterial);
  });
}
