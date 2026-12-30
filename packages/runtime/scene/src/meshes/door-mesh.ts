import { BoxGeometry, CylinderGeometry, Group, MeshStandardMaterial } from 'three';
import type { BufferGeometry, Mesh } from 'three';
import type { Element } from '@house/editor-state';
import { swingDirection } from '@house/project-model';
import { elementGroup, outerSide } from './mesh-tools';
import { surfaceMaterial } from '../surfaces/surface-material';
import { joinery, moulding } from './joinery';

export function doorMesh(element: Element): Group {
  const group = elementGroup(element),
    leaf = new Group(),
    right = element.opening?.hinge === 'right',
    h = element.opening?.height ?? 2.1,
    width = element.width;
  group.userData['openingSide'] = outerSide(element);
  leaf.position.z = right ? width : 0;
  leaf.rotation.y = (swingDirection(element.opening) * (right ? -1 : 1) * Math.PI) / 2;
  const material = doorMaterial(element.material);
  const slab = joinery(panels(width, h, element.material), material);
  slab.position.z = (right ? -width : width) / 2;
  leaf.add(slab, hardware(width, h, right ? -1 : 1));
  group.add(frame(width, h, Math.max(0.06, element.depth / 2)), leaf);
  return group;
}

function doorMaterial(finish: string): MeshStandardMaterial {
  return surfaceMaterial(finish === 'timber' ? 'MAT-008' : finish);
}

function panels(width: number, h: number, finish: string): BufferGeometry[] {
  const slab = new BoxGeometry(0.045, h, width).translate(0, h / 2, 0);
  if (width < 0.45 || h < 1 || finish === 'glass' || finish === 'metal') return [slab];
  const rail = Math.min(0.13, width * 0.16),
    panel = (height: number, base: number): BufferGeometry =>
      moulding({ width: width - 2 * rail, height }, [
        [0, 0.023],
        [0.004, 0.028],
        [0.011, 0.028],
        [0.023, 0.023],
      ]).translate(0, base, 0);
  return [
    slab,
    panel(h * 0.4 - rail * 1.5, rail),
    panel(h * 0.6 - rail * 1.5, h * 0.4 + rail / 2),
  ];
}

function hardware(width: number, h: number, direction: number): Mesh {
  const y = Math.min(1, h / 2),
    z = direction * (width - Math.min(0.085, width * 0.17)),
    reach = Math.min(0.125, width * 0.36),
    parts: BufferGeometry[] = [];
  for (const sign of [-1, 1]) {
    parts.push(
      new CylinderGeometry(0.028, 0.028, 0.008, 16)
        .rotateZ(Math.PI / 2)
        .translate(sign * 0.026, y, z),
      new CylinderGeometry(0.01, 0.01, 0.048, 10)
        .rotateZ(Math.PI / 2)
        .translate(sign * 0.05, y, z),
      new CylinderGeometry(0.009, 0.009, reach, 10)
        .rotateX(Math.PI / 2)
        .translate(sign * 0.073, y, z - direction * (reach / 2 - 0.008)),
    );
  }
  return joinery(
    parts,
    new MeshStandardMaterial({ color: 0xb6aa96, metalness: 0.76, roughness: 0.32 }),
  );
}

/** The casing stands 3 mm in front of the skirting, which runs on behind it. */
function frame(width: number, h: number, depth: number): Mesh {
  const casing = moulding({ width: width + 0.12, height: h + 0.06, openBottom: true }, [
    [0, depth + 0.012],
    [0.004, depth + 0.017],
    [0.042, depth + 0.017],
    [0.048, depth + 0.008],
    [0.048, depth + 0.004],
    // The lining stands 4 mm into the opening: in one plane with the cut wall both would flicker.
    [0.064, depth + 0.004],
  ]).translate(0, 0, width / 2);
  return joinery([casing], surfaceMaterial('MAT-008'));
}
