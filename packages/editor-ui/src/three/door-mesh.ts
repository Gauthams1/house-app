import { Group } from 'three';
import type { Element } from '@house/editor-state';
import { swingDirection } from '@house/project-model';
import { elementGroup } from './mesh-tools';
import { furniturePart } from './furniture-parts';
export function doorMesh(element: Element, selected: boolean): Group {
  const group = elementGroup(element),
    leaf = new Group();
  const right = element.opening?.hinge === 'right';
  leaf.position.z = right ? element.width : 0;
  leaf.rotation.y = (swingDirection(element.opening) * (right ? -1 : 1) * Math.PI) / 2;
  finishLeaf(leaf, element, right, selected);
  frame(group, element);
  group.add(leaf);
  return group;
}
function finishLeaf(leaf: Group, e: Element, right: boolean, selected: boolean): void {
  const h = e.opening?.height ?? 2.1,
    direction = right ? -1 : 1;
  furniturePart(
    leaf,
    [0.045, h, e.width],
    [0, h / 2, (direction * e.width) / 2],
    selected ? '#8baa84' : e.material,
  );
  for (const x of [-0.04, 0.04])
    furniturePart(leaf, [0.05, 0.025, 0.14], [x, 1, direction * e.width * 0.84], 'metal');
}
function frame(group: Group, e: Element): void {
  const h = e.opening?.height ?? 2.1;
  for (const z of [-0.025, e.width + 0.025])
    furniturePart(group, [0.13, h, 0.05], [0, h / 2, z], 'MAT-008');
  furniturePart(
    group,
    [0.13, 0.06, e.width + 0.1],
    [0, h + 0.03, e.width / 2],
    'MAT-008',
  );
}
