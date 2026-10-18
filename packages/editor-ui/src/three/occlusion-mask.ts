import { Mesh, MeshPhysicalMaterial, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import { Pass } from 'three/addons/postprocessing/Pass.js';
export class OcclusionMask extends Pass {
  private readonly hidden: Mesh[] = [];
  constructor(private readonly model: Group) {
    super();
    this.needsSwap = false;
  }
  override render(): void {
    this.model.traverseVisible((child) => {
      if (child instanceof Mesh && transmissive(child as Mesh)) {
        this.hidden.push(child as Mesh);
        child.visible = false;
      }
    });
  }
  restore(): void {
    for (const mesh of this.hidden) mesh.visible = true;
    this.hidden.length = 0;
  }
}
export class RestoreOcclusionMask extends Pass {
  constructor(private readonly mask: OcclusionMask) {
    super();
    this.needsSwap = false;
  }
  override render(): void {
    this.mask.restore();
  }
}
function transmissive(mesh: Mesh): boolean {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  return materials.some(
    (m) =>
      (m instanceof MeshPhysicalMaterial && m.transmission > 0) ||
      (m instanceof MeshStandardMaterial && m.transparent && m.opacity < 1),
  );
}
