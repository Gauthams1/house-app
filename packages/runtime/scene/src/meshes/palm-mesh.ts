import {
  BufferGeometry,
  Float32BufferAttribute,
  InstancedMesh,
  MeshStandardMaterial,
  DoubleSide,
  Object3D,
  Color,
  CylinderGeometry,
  Mesh,
  Vector3,
} from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
const FRONDS = 11,
  PAIRS = 12;
export function palmMesh(e: Element, group: Group): Group {
  const h = e.height ?? 3,
    spread = Math.min(e.width, e.depth) * 0.65;
  const trunk = new Mesh(
    new CylinderGeometry(0.055, 0.1, h * 0.85, 10, 8),
    new MeshStandardMaterial({ color: 0x847058, roughness: 0.95 }),
  );
  trunk.position.set(e.width / 2, h * 0.425, e.depth / 2);
  trunk.castShadow = trunk.receiveShadow = true;
  const leaves = new InstancedMesh(
    leafGeometry(),
    new MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, side: DoubleSide }),
    FRONDS * PAIRS * 2,
  );
  leaves.position.set(e.width / 2, h * 0.85, e.depth / 2);
  populate(leaves, spread, h);
  leaves.castShadow = leaves.receiveShadow = true;
  group.add(trunk, leaves);
  return group;
}
function leafGeometry(): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      [0, 0, 0, 0.5, 0, 0.32, 0, 0.07, 0.5, 0, 0, 1, -0.5, 0, 0.32],
      3,
    ),
  );
  geometry.setIndex([0, 1, 2, 1, 3, 2, 3, 4, 2, 4, 0, 2]);
  geometry.computeVertexNormals();
  return geometry;
}
function populate(leaves: InstancedMesh, spread: number, height: number): void {
  for (let frond = 0; frond < FRONDS; frond += 1) {
    const angle = (frond * Math.PI * 2) / FRONDS;
    for (let pair = 0; pair < PAIRS; pair += 1)
      leafletPair(leaves, { angle, pair, frond }, { spread, height });
  }
  leaves.instanceMatrix.needsUpdate = true;
  leaves.computeBoundingSphere();
}
function leafletPair(
  leaves: InstancedMesh,
  row: { angle: number; pair: number; frond: number },
  size: { spread: number; height: number },
): void {
  const t = (row.pair + 0.5) / PAIRS,
    reach = t * size.spread;
  const origin = new Vector3(
    Math.sin(row.angle) * reach,
    Math.sin(t * Math.PI) * size.height * 0.055 - t * t * size.height * 0.13,
    Math.cos(row.angle) * reach,
  );
  for (const side of [-1, 1]) {
    const blade = new Object3D(),
      angle = row.angle + side * 1.1;
    blade.position.copy(origin);
    blade.quaternion.setFromUnitVectors(
      new Vector3(0, 0, 1),
      new Vector3(Math.sin(angle), -0.25 - t * 0.4, Math.cos(angle)).normalize(),
    );
    blade.scale.set(
      size.spread * 0.11,
      1,
      size.spread * (0.3 + Math.sin(t * Math.PI) * 0.48),
    );
    blade.updateMatrix();
    installLeaf(
      leaves,
      blade,
      row.frond * PAIRS * 2 + row.pair * 2 + (side === 1 ? 1 : 0),
    );
  }
}
function installLeaf(leaves: InstancedMesh, blade: Object3D, index: number): void {
  leaves.setMatrixAt(index, blade.matrix);
  leaves.setColorAt(
    index,
    new Color().setHSL(0.27 + (index % 3) * 0.012, 0.32, 0.19 + (index % 5) * 0.018),
  );
}
