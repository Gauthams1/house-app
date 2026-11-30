import { surfaceMaterial } from '../surfaces/surface-material';
import { MeshStandardMaterial } from 'three';
import type { Mesh } from 'three';
import { rampMesh } from './ramp-mesh';
import { circulationSupport } from './circulation-support';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { circulationMetrics } from '@house/project-model';
import type { SpatialViewState } from '../scene-types';
import { box, elementGroup } from './mesh-tools';
export function circulationMesh(e: Element, state: SpatialViewState): Group {
  const group = elementGroup(e);
  const m = circulationMetrics(e, state);
  if (e.kind === 'stair') {
    for (let n = 1; n < m.risers; n += 1)
      group.add(
        box(
          [e.width, 0.12, m.tread],
          [e.width / 2, (m.rise * n) / m.risers, m.tread * (n - 0.5)],
          0xb9afa0,
        ),
      );
  } else group.add(rampMesh(e, m.rise));
  const landing = e.circulation?.landing ?? 1.2;
  group.add(
    box(
      [e.width, 0.15, landing],
      [e.width / 2, m.rise - 0.075, e.depth + landing / 2],
      0xb9afa0,
    ),
  );
  group.add(box([e.width, 0.15, landing], [e.width / 2, -0.075, -landing / 2], 0xb9afa0));
  if (e.kind === 'ramp') finishLandings(group);
  circulationSupport(group, e, m.rise);
  return group;
}

function finishLandings(group: Group): void {
  for (const child of group.children) {
    const mesh = child as Mesh;
    if (mesh.name === 'ramp-deck' || !(mesh.material instanceof MeshStandardMaterial))
      continue;
    mesh.material.dispose();
    mesh.material = surfaceMaterial('SURF-concrete');
    mesh.castShadow = mesh.receiveShadow = true;
  }
}
