import { Mesh, MeshStandardMaterial } from 'three';
import type { Group } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { surfaceMaterial } from '../surfaces/surface-material';
import { metreBoxUV } from '../surfaces/surface-uv';
type Triple = [number, number, number];
export function furniturePart(
  group: Group,
  size: Triple,
  position: Triple,
  finish: string,
): void {
  const geometry = new RoundedBoxGeometry(
    ...size,
    1,
    Math.min(0.025, ...size.map((n) => n / 5)),
  );
  metreBoxUV(geometry);
  const material = finish.startsWith('#')
    ? new MeshStandardMaterial({ color: finish, roughness: 0.9 })
    : surfaceMaterial(finish);
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
}
