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
    ringedTrunk(h),
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }),
  );
  trunk.position.set(e.width / 2, h * 0.425, e.depth / 2);
  trunk.castShadow = trunk.receiveShadow = true;
  const leaves = new InstancedMesh(
    leafGeometry(),
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: DoubleSide }),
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
  geometry.setAttribute(
    'color',
    new Float32BufferAttribute(
      [0.56, 0.66, 0.48, 0.76, 0.84, 0.72, 1, 1, 0.89, 1, 0.94, 0.61, 0.71, 0.79, 0.67],
      3,
    ),
  );
  geometry.setIndex([0, 1, 2, 1, 3, 2, 3, 4, 2, 4, 0, 2]);
  geometry.computeVertexNormals();
  return geometry;
}
function populate(leaves: InstancedMesh, spread: number, height: number): void {
  for (let frond = 0; frond < FRONDS; frond += 1) {
    const angle = frond * 2.399963;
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
    age = row.frond / (FRONDS - 1),
    reach = t * size.spread * (0.56 + age * 0.44);
  const origin = new Vector3(
    Math.sin(row.angle) * reach,
    size.height * (Math.sin(t * Math.PI) * 0.067 + t * (0.12 - age * 0.28)),
    Math.cos(row.angle) * reach,
  );
  for (const side of [-1, 1]) {
    const blade = new Object3D(),
      angle = row.angle + side * (1.24 - t * 0.45);
    blade.position.copy(origin);
    blade.quaternion.setFromUnitVectors(
      new Vector3(0, 0, 1),
      new Vector3(Math.sin(angle), -0.25 - t * 0.4, Math.cos(angle)).normalize(),
    );
    blade.scale.set(
      size.spread * 0.11,
      size.spread * 0.38,
      size.spread * (0.18 + Math.sin(t * Math.PI) * 0.42),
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

function ringedTrunk(height: number): CylinderGeometry {
  const geometry = new CylinderGeometry(0.055, 0.1, height * 0.85, 10, 24),
    points = geometry.getAttribute('position'),
    colors = new Float32BufferAttribute(new Float32Array(points.count * 3), 3);
  for (let i = 0; i < points.count; i++) {
    const t = points.getY(i) / Math.max(height * 0.85, 0.001) + 0.5,
      ring = Math.round(t * 24) % 2,
      radius = 1 + ring * 0.045,
      shade = 0.66 + 0.2 * t + 0.28 * ring + Math.sin(i * 4.2) * 0.06;
    points.setX(i, points.getX(i) * radius + 0.055 * Math.sin(Math.PI * t));
    points.setZ(i, points.getZ(i) * radius);
    colors.setXYZ(i, 0.27 * shade, 0.19 * shade, 0.12 * shade);
  }
  geometry.setAttribute('color', colors);
  geometry.computeVertexNormals();
  return geometry;
}
