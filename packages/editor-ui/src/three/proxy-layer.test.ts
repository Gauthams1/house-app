import { expect, it } from 'vitest';
import { Group, InstancedMesh, Matrix4, Vector3 } from 'three';
import type { SpatialViewState } from './scene-types';
import { updateProxyLayer } from './proxy-layer';
import { previewProxy } from './proxy-transform';
const state: SpatialViewState = {
  elements: [
    {
      id: 'chair',
      name: 'Chair',
      kind: 'furniture',
      x: 2,
      y: 3,
      width: 1,
      depth: 1,
      height: 1,
      rotation: 0,
      material: 'stone',
    },
  ],
  selected: '',
  revision: 0,
  readOnly: false,
  mode: 'move',
  dark: false,
  textureRepeat: 1,
};
it('reuses one GPU proxy mesh and retains the instance identity when an object moves', (): void => {
  const model = new Group();
  updateProxyLayer(model, state);
  const mesh = model.children[0];
  updateProxyLayer(model, { ...state, selected: 'chair' });
  expect(model.children[0]).toBe(mesh);
  expect(mesh?.userData['ids']).toEqual(['chair']);
});
it('previews mouse movement on the correct instance and elevation', (): void => {
  const model = new Group();
  updateProxyLayer(model, state);
  const e = state.elements[0];
  if (!e) throw new Error('Missing chair');
  previewProxy(model, { ...e, x: 4 }, 3);
  const mesh = model.children[0];
  if (!(mesh instanceof InstancedMesh)) throw new Error('Missing instances');
  const matrix = new Matrix4();
  mesh.getMatrixAt(0, matrix);
  expect(new Vector3().setFromMatrixPosition(matrix).toArray()).toEqual([4, 3.5, 3]);
});
