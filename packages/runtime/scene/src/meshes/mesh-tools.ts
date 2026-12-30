import { BoxGeometry, MeshStandardMaterial, Mesh, Group } from 'three';
import type { Element } from '@house/editor-state';
export function box(
  size: [number, number, number],
  position: [number, number, number],
  color: number,
): Mesh {
  const mesh = new Mesh(
    new BoxGeometry(...size),
    new MeshStandardMaterial({ color, roughness: 0.8 }),
  );
  mesh.position.set(...position);
  return mesh;
}
export function elementGroup(element: Element): Group {
  const group = new Group();
  group.name = element.id;
  group.userData['elementId'] = element.id;
  group.position.set(element.x, 0, element.y);
  group.rotation.y = (-element.rotation * Math.PI) / 180;
  return group;
}
export function tagGroup(group: Group, id: string): void {
  group.traverse((child): void => {
    child.userData['elementId'] = id;
  });
}
/** The side of an opening that looks outside, as it is turned in its wall. */
export function outerSide({ opening }: Element): 'east' | 'west' | undefined {
  if (opening?.destinationId) return undefined;
  return opening?.wall === 'north' || opening?.wall === 'east' ? 'east' : 'west';
}
