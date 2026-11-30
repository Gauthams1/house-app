import { Mesh, MeshStandardMaterial, DoubleSide } from 'three';
import type { Group } from 'three';
export function prepareVegetation(group: Group): void {
  group.traverse((object): void => {
    if (!(object instanceof Mesh)) return;
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) leafCutout(material);
  });
}
function leafCutout(material: unknown): void {
  if (
    !(material instanceof MeshStandardMaterial) ||
    !material.transparent ||
    !material.map
  )
    return;
  material.transparent = false;
  material.alphaTest = 0.45;
  material.depthWrite = true;
  material.side = DoubleSide;
  material.needsUpdate = true;
}
