import { Mesh, BoxGeometry } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { architecturalGlass } from './architectural-glass';
import { elementGroup } from './mesh-tools';
import { furniturePart } from './furniture-parts';
export function windowMesh(e: Element, selected: boolean): Group {
  const group = elementGroup(e);
  group.userData['openingSide'] = ['north', 'east'].includes(e.opening?.wall ?? '')
    ? 'east'
    : 'west';
  const sill = e.opening?.sill ?? 0.9,
    height = e.opening?.height ?? 1.2;
  const pane = new Mesh(new BoxGeometry(0.025, height, e.width), architecturalGlass());
  pane.position.set(0, sill + height / 2, e.width / 2);
  group.add(pane);
  windowFrame(group, e, { sill, height, selected });
  return group;
}
function windowFrame(
  group: Group,
  e: Element,
  options: { sill: number; height: number; selected: boolean },
): void {
  const { sill, height, selected } = options,
    finish = selected ? '#3c865e' : 'metal';
  for (const y of [sill, sill + height])
    furniturePart(group, [0.12, 0.045, e.width], [0, y, e.width / 2], finish);
  for (const z of [0, e.width])
    furniturePart(group, [0.12, height, 0.045], [0, sill + height / 2, z], finish);
}
