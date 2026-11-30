import { Mesh } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { inclinedGeometry } from './inclined-geometry';
import { surfaceMaterial } from '../surfaces/surface-material';
export function rampMesh(e: Element, rise: number): Mesh {
  const mesh = new Mesh(
    inclinedGeometry(e.width, e.depth, rise),
    surfaceMaterial(e.material === 'stone' ? 'SURF-concrete' : e.material),
  );
  mesh.name = 'ramp-deck';
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
export function rampKerbs(group: Group, e: Element, rise: number): void {
  const width = Math.min(0.12, e.width / 8);
  for (const x of [0, e.width - width]) {
    const mesh = new Mesh(
      inclinedGeometry(width, e.depth, rise, 0.18),
      surfaceMaterial('SURF-concrete'),
    );
    mesh.position.set(x, 0.18, 0);
    mesh.name = 'ramp-kerb';
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
}
