import { Mesh, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
export function wallTrim(group: Group): void {
  const walls = group.children.filter(
    (child): child is Mesh => child instanceof Mesh && Boolean(child.userData['wall']),
  );
  for (const wall of walls) {
    const bounds = wall.geometry.boundingBox;
    if (!bounds) wall.geometry.computeBoundingBox();
    if (wall.position.y - (wall.geometry.boundingBox?.max.y ?? 0) > 0.01) continue;
    group.add(makeTrim(wall));
  }
}
function makeTrim(wall: Mesh): Mesh {
  const geometry = wall.geometry.clone();
  const trim = new Mesh(
    geometry,
    new MeshStandardMaterial({ color: 0xddd8ca, roughness: 0.45 }),
  );
  trim.position.copy(wall.position);
  trim.position.y = 0.045;
  trim.scale.set(
    1.012,
    0.09 / Math.max(0.09, (wall.geometry.boundingBox?.max.y ?? 1) * 2),
    1.012,
  );
  trim.userData['wall'] = true;
  trim.userData['wallSide'] = String(wall.userData['wallSide']);
  return trim;
}
