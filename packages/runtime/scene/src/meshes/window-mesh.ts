import { Mesh, BoxGeometry, MeshStandardMaterial } from 'three';
import type { Group, BufferGeometry } from 'three';
import type { Element } from '@house/editor-state';
import { architecturalGlass } from './architectural-glass';
import { elementGroup } from './mesh-tools';
import { joinery, moulding } from './joinery';

export function windowMesh(e: Element, selected: boolean): Group {
  const group = elementGroup(e);
  group.userData['openingSide'] = ['north', 'east'].includes(e.opening?.wall ?? '')
    ? 'east'
    : 'west';
  const sill = e.opening?.sill ?? 0.9,
    height = e.opening?.height ?? 1.2,
    width = e.width,
    depth = Math.max(0.06, e.depth / 2),
    inset = Math.min(0.05, width / 5, height / 5);
  const pane = new Mesh(
    new BoxGeometry(0.025, height - inset, width - inset),
    architecturalGlass(),
  );
  pane.position.set(0, sill + height / 2, width / 2);
  const frame = joinery(
    sash(width, height, depth, inset),
    new MeshStandardMaterial({
      color: selected ? 0x3c865e : 0x444b4a,
      metalness: 0.48,
      roughness: 0.38,
    }),
  );
  frame.position.set(0, sill, width / 2);
  group.add(pane, frame);
  return group;
}
function sash(width: number, height: number, d: number, i: number): BufferGeometry[] {
  const rim = moulding({ width, height }, [
    [0, d],
    [0.06 * i, d + 0.003],
    [0.48 * i, d + 0.003],
    [0.52 * i, d],
    [0.52 * i, 0.038],
    [0.83 * i, 0.038],
    [i, 0.021],
  ]);
  const parts: BufferGeometry[] = [
    rim,
    new BoxGeometry(2 * d + 0.064, 0.018, width + 0.04).translate(0, -0.009, 0),
  ];
  if (width >= 1.6)
    parts.push(
      new BoxGeometry(0.067, height - 2 * i, 0.048).translate(0, height / 2, 0),
      new BoxGeometry(0.076, height - 2 * i, 0.028).translate(0, height / 2, 0),
    );
  return parts;
}
