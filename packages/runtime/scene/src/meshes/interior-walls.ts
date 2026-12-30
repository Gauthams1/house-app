import { Vector3 } from 'three';
import type { Group, Object3D } from 'three';
import type { SceneContext } from '../scene-types';
import { modelVersion } from '../redraw';
interface Side {
  wall: Object3D;
  at: Vector3;
  /** Points away from the room. */
  outward: Vector3;
}
const normals: Record<string, [number, number, number]> = {
  north: [0, 0, -1],
  south: [0, 0, 1],
  east: [1, 0, 0],
  west: [-1, 0, 0],
};
const known = new WeakMap<Group, { version: number; sides: Side[] }>();
/** True for a wall with a room on one side only. Walls between rooms always stay. */
export function outerWall({ userData }: Object3D): boolean {
  return userData['wallSide'] !== undefined && userData['shared'] !== true;
}
/**
 * Takes away the outer walls between the camera and the rooms, with their windows and
 * doors, and gives back all others.
 */
export function interiorWalls({
  model,
  camera,
}: Pick<SceneContext, 'model' | 'camera'>): void {
  if (model.userData['view'] !== 'interior') return;
  const { position } = camera;
  for (const { wall, at, outward } of sidesOf(model))
    wall.visible = outward.dot(position) <= outward.dot(at);
}
function sidesOf(model: Group): Side[] {
  const version = modelVersion(model);
  const last = known.get(model);
  if (last?.version === version) return last.sides;
  model.updateMatrixWorld(true);
  const sides: Side[] = [];
  for (const group of model.children)
    if (group.userData['inView'] !== false) collect(group, sides);
  known.set(model, { version, sides });
  return sides;
}
function collect(group: Object3D, sides: Side[]): void {
  group.traverse((wall) => {
    const { wallSide, openingSide } = wall.userData as Record<string, string>;
    const side = outerWall(wall) ? wallSide : openingSide;
    const normal = normals[side ?? ''];
    if (!normal) return;
    sides.push({
      wall,
      at: wall.getWorldPosition(new Vector3()),
      outward: new Vector3(...normal).transformDirection(wall.matrixWorld),
    });
  });
}
