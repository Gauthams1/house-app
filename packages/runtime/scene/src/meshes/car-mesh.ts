import {
  Color,
  Float32BufferAttribute,
  LatheGeometry,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector2,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { elementGroup } from './mesh-tools';
const colors: Record<string, number> = {
  blue: 0x3c709e,
  red: 0xa74343,
  silver: 0xb8bdc4,
};
export function carMesh(e: Element, selected: boolean): Group {
  const group = elementGroup(e);
  const color = selected ? 0x8baa84 : (colors[e.material] ?? 0x3c709e);
  const body = new Mesh(
    new RoundedBoxGeometry(e.width * 0.96, 0.65, e.depth, 2, 0.16),
    new MeshPhysicalMaterial({ color, metalness: 0.58, roughness: 0.29, clearcoat: 0.8 }),
  );
  body.position.y = 0.59;
  group.add(body, cabin(e));
  for (const x of [-1, 1])
    for (const z of [-e.depth * 0.3, e.depth * 0.3]) group.add(wheel(x, e.width, z));
  for (const child of group.children) child.castShadow = child.receiveShadow = true;
  return group;
}

function cabin(e: Element): Mesh {
  const shell = new RoundedBoxGeometry(e.width * 0.9, 0.63, e.depth * 0.7, 2, 0.14);
  const p = shell.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 0.63 + 0.5;
    p.setX(i, p.getX(i) * (1 - 0.18 * t));
    p.setZ(i, p.getZ(i) * (1 - 0.45 * t) - e.depth * 0.035 * t);
  }
  shell.computeVertexNormals();
  const mesh = new Mesh(
    shell,
    new MeshStandardMaterial({ color: 0x263941, metalness: 0.36, roughness: 0.13 }),
  );
  mesh.position.y = 1.16;
  return mesh;
}

// Revolve the tyre and recessed alloy hub together for one draw per wheel.
function wheel(side: number, width: number, z: number): Mesh {
  const profile = [
    new Vector2(0, -0.1),
    new Vector2(0.29, -0.1),
    new Vector2(0.33, -0.07),
    new Vector2(0.33, 0.07),
    new Vector2(0.3, 0.1),
    new Vector2(0.22, 0.1),
    new Vector2(0.21, 0.105),
    new Vector2(0.18, 0.08),
    new Vector2(0.06, 0.08),
    new Vector2(0.05, 0.1),
    new Vector2(0, 0.1),
  ];
  const geometry = new LatheGeometry(profile, 24);
  const tones = profile.map((_, i) => new Color(i < 6 ? 0x222427 : 0xaab2b6));
  geometry.setAttribute(
    'color',
    new Float32BufferAttribute(
      Array.from({ length: 25 }, () => tones.flatMap((c) => c.toArray())).flat(),
      3,
    ),
  );
  const mesh = new Mesh(
    geometry,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.25 }),
  );
  mesh.rotation.z = (-side * Math.PI) / 2;
  mesh.position.set(side * (width / 2 - 0.105), 0.33, z);
  return mesh;
}
