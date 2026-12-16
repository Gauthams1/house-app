import { Mesh, MeshStandardMaterial, DoubleSide, BufferAttribute } from 'three';
import type { Group, BufferGeometry, Box3 } from 'three';

// Called on the decoded template. Plant clones inherit the baked canopy colours.
export function prepareVegetation(group: Group): void {
  const shaded = new Set<BufferGeometry>();
  group.traverse((object): void => {
    if (!(object instanceof Mesh)) return;
    const materials: unknown[] = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) {
      if (!(material instanceof MeshStandardMaterial)) continue;
      if (leafCutout(material) || material.vertexColors)
        shadeCanopy(object.geometry as BufferGeometry, material, shaded);
    }
  });
}

function leafCutout(material: MeshStandardMaterial): boolean {
  if (!material.map || (!material.transparent && !material.alphaTest)) return false;
  material.transparent = false;
  material.alphaTest ||= 0.45;
  material.alphaToCoverage = true;
  material.depthWrite = true;
  material.side = DoubleSide;
  return true;
}

function shadeCanopy(
  geometry: BufferGeometry,
  material: MeshStandardMaterial,
  shaded: Set<BufferGeometry>,
): void {
  material.vertexColors = true;
  if (shaded.has(geometry)) return;
  shaded.add(geometry);
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  if (bounds && !bounds.isEmpty()) bakeLight(geometry, bounds);
}

// Lower, sheltered leaves receive less skylight. Preserve authored vertex paint
// on desert plants and use just three bytes per vertex for textured foliage.
function bakeLight(geometry: BufferGeometry, { min, max }: Box3): void {
  const p = geometry.getAttribute('position'),
    colors = geometry.hasAttribute('color')
      ? geometry.getAttribute('color')
      : new BufferAttribute(new Uint8Array(p.count * 3).fill(255), 3, true),
    height = Math.max(max.y - min.y, 0.001),
    centerX = (min.x + max.x) / 2,
    centerZ = (min.z + max.z) / 2,
    width = Math.max(max.x - min.x, 0.001),
    depth = Math.max(max.z - min.z, 0.001);
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) - min.y) / height,
      x = (p.getX(i) - centerX) / width,
      z = (p.getZ(i) - centerZ) / depth,
      light = Math.min(1, 0.58 + 0.41 * t + 0.65 * (x * x + z * z));
    colors.setXYZ(
      i,
      colors.getX(i) * light * (0.9 + t * 0.1),
      colors.getY(i) * light,
      colors.getZ(i) * light * (1.08 - t * 0.12),
    );
  }
  geometry.setAttribute('color', colors);
}
