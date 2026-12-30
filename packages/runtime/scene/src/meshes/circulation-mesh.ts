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
  group.add(landing(e, m.rise, 1), landing(e, 0, -1));
  if (e.kind === 'ramp') finishLandings(group);
  circulationSupport(group, e, m.rise);
  return group;
}

/** A floor that joins shows its own finish: the landing stays 4 mm inside it all round. */
function landing(e: Element, level: number, side: 1 | -1): Mesh {
  const length = e.circulation?.landing ?? 1.2;
  const middle = (side > 0 ? e.depth : 0) + (side * length) / 2;
  return box(
    [e.width - 0.008, 0.15, length - 0.008],
    [e.width / 2, level - 0.079, middle],
    0xb9afa0,
  );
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
