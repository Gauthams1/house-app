import { expect, it, vi } from 'vitest';
import { Group, Mesh, MeshStandardMaterial, Scene } from 'three';
import type { SceneActions, SpatialViewState } from './scene-types';
import { updateScene } from './update-scene';
import { disposeObject } from './dispose';
const state: SpatialViewState = {
  elements: [
    {
      id: 'R',
      name: 'Room',
      kind: 'room',
      x: 0,
      y: 0,
      width: 4,
      depth: 4,
      rotation: 0,
      material: 'timber',
      levelId: 'G',
    },
  ],
  selected: '',
  revision: 0,
  readOnly: false,
  mode: 'move',
  dark: false,
  textureRepeat: 1,
  buildingView: 'exterior',
};
it('retains geometry and restores walls, opacity and clipping across view changes', () => {
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 };
  const actions = { select: vi.fn(), commit: vi.fn(), status: vi.fn() };
  updateScene(ctx, state, actions);
  const room = ctx.model.getObjectByName('R');
  const wall = room?.children.find((child) => child.userData['wall']) as Mesh;
  const material = (wall.material as MeshStandardMaterial[])[0];
  if (!material) throw new Error('Expected wall material');
  checkTransitions(ctx, actions, wall, material);
  expect(ctx.model.getObjectByName('R')).toBe(room);
  disposeObject(ctx.model);
});
function checkTransitions(
  ctx: { model: Group; scene: Scene; generation: number },
  actions: SceneActions,
  wall: Mesh,
  material: MeshStandardMaterial,
): void {
  updateScene(ctx, { ...state, buildingView: 'cutaway' }, actions);
  expect(material.opacity).toBe(0.35);
  updateScene(ctx, { ...state, buildingView: 'interior' }, actions);
  expect(wall.visible).toBe(false);
  updateScene(ctx, { ...state, buildingView: 'section' }, actions);
  expect(material.clippingPlanes).toHaveLength(1);
  updateScene(ctx, state, actions);
  expect([
    wall.visible,
    material.opacity,
    material.transparent,
    material.clippingPlanes,
  ]).toEqual([true, 1, false, null]);
}
