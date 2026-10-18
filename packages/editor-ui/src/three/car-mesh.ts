import { CylinderGeometry, Mesh, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { box, elementGroup } from './mesh-tools';
const colors: Record<string, number> = {
  blue: 0x3c709e,
  red: 0xa74343,
  silver: 0xb8bdc4,
};
export function carMesh(e: Element, selected: boolean): Group {
  const group = elementGroup(e);
  const color = selected ? 0x8baa84 : (colors[e.material] ?? 0x3c709e);
  group.add(box([e.width, 0.55, e.depth], [0, 0.65, 0], color));
  group.add(box([e.width * 0.8, 0.55, e.depth * 0.5], [0, 1.15, 0], 0x354c5c));
  for (const x of [-e.width / 2, e.width / 2])
    for (const z of [-e.depth * 0.3, e.depth * 0.3]) group.add(wheel(x, z));
  return group;
}
function wheel(x: number, z: number): Mesh {
  const mesh = new Mesh(
    new CylinderGeometry(0.32, 0.32, 0.2, 16),
    new MeshStandardMaterial({ color: 0x24272b }),
  );
  mesh.rotation.z = Math.PI / 2;
  mesh.position.set(x, 0.35, z);
  return mesh;
}
