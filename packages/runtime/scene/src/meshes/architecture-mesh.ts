import { MeshStandardMaterial, Mesh, PointLight } from 'three';
import { glassGuard } from './glass-guard';
import { gateMesh } from './gate-mesh';
import { palmMesh } from './palm-mesh';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { box, elementGroup } from './mesh-tools';
import { bevelComponent } from './finish-geometry';
import { componentMaterial } from '../surfaces/component-material';
export function architectureMesh(e: Element): Group {
  const group = elementGroup(e);
  const t = e.architecture?.type;
  if (e.kind === 'void') return group;
  if (t === 'gate' || t === 'railing') return guardMesh(e, group);
  if (t === 'planting') return palmMesh(e, group);
  if (t === 'screen' && e.material === 'timber') return fins(e, group);
  group.add(componentBox(e));
  if (t === 'light') group.add(new PointLight(0xffd2a0, 4, 5, 2));
  return group;
}
function fins(e: Element, group: Group): Group {
  const count = Math.min(40, Math.ceil(e.depth / 0.18));
  for (let i = 0; i < count; i += 1) group.add(timberFin(e, (i * e.depth) / count));
  return group;
}

/** The plot lies this far below the ground floor. Garden walls reach down to it. */
const FOOT = 0.23;
function componentBox(e: Element): Mesh {
  const foot = e.architecture?.type === 'boundary' ? FOOT : 0;
  const h = (e.height ?? 0.2) + foot;
  const middle: [number, number, number] = [e.width / 2, h / 2 - foot, e.depth / 2];
  const mesh = box([e.width, h, e.depth], middle, 0xffffff);
  if (Array.isArray(mesh.material))
    mesh.material.forEach((m): void => {
      m.dispose();
    });
  else mesh.material.dispose();
  bevelComponent(mesh, [e.width, h, e.depth]);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.material = componentMaterial(e);
  return mesh;
}

function timberFin(e: Element, z: number): Mesh {
  const mesh = box(
    [e.width, e.height ?? 2.9, 0.06],
    [e.width / 2, (e.height ?? 2.9) / 2, z],
    0xffffff,
  );
  if (mesh.material instanceof MeshStandardMaterial) mesh.material.dispose();
  mesh.material = componentMaterial(e);
  bevelComponent(mesh, [e.width, e.height ?? 2.9, 0.06]);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function guardMesh(e: Element, group: Group): Group {
  return e.architecture?.type === 'railing' && e.material === 'glass'
    ? glassGuard(e, group)
    : gateMesh(e, group);
}
