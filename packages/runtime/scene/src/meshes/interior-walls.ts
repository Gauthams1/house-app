import { Vector3 } from 'three';
import type { Object3D } from 'three';
import type { SceneContext } from '../scene-types';
const normals: Record<string, [number, number, number]> = {
  north: [0, 0, -1],
  south: [0, 0, 1],
  east: [1, 0, 0],
  west: [-1, 0, 0],
};
export function interiorWalls(ctx: Pick<SceneContext, 'model' | 'camera'>): void {
  if (ctx.model.userData['view'] !== 'interior') return;
  ctx.model.updateMatrixWorld(true);
  ctx.model.traverse((child) => {
    const side =
      normals[String(child.userData['wallSide'] ?? child.userData['openingSide'])];
    if (side) faceCamera(child, side, ctx.camera.position);
  });
}
function faceCamera(
  wall: Object3D,
  side: [number, number, number],
  camera: Vector3,
): void {
  const normal = new Vector3(...side).transformDirection(wall.matrixWorld);
  const toward = camera.clone().sub(wall.getWorldPosition(new Vector3()));
  wall.visible = normal.dot(toward) <= 0;
}
