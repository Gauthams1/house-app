import { afterEach, expect, it, vi } from 'vitest';
import {
  ACESFilmicToneMapping,
  Group,
  HalfFloatType,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
} from 'three';
import type { Object3D, Vector2, WebGLRenderTarget } from 'three';
import type { SceneContext } from './scene-types';
import { RenderPipeline } from './render-pipeline';
afterEach(() => {
  vi.unstubAllGlobals();
});
/** A renderer that writes down what is asked of it for the house, and for which target. */
function context(): { ctx: SceneContext; calls: string[] } {
  const calls: string[] = [];
  const scene = new Scene(),
    model = new Group();
  model.userData['view'] = 'section';
  let target: WebGLRenderTarget | null = null;
  const note = (name: string, what: Object3D): void => {
    if (what === scene)
      calls.push(
        `${name} ${target?.texture.type === HalfFloatType ? 'picture' : 'screen'}`,
      );
  };
  const renderer = {
    domElement: { dataset: {} },
    shadowMap: {},
    toneMapping: ACESFilmicToneMapping,
    toneMappingExposure: 1,
    outputColorSpace: SRGBColorSpace,
    getDrawingBufferSize: (size: Vector2): Vector2 => size.set(4, 4),
    setRenderTarget: (next: WebGLRenderTarget | null): void => {
      target = next;
    },
    compile: (what: Object3D): void => {
      note('ask', what);
    },
    render: (what: Object3D): void => {
      note('draw', what);
    },
  };
  const ctx = { renderer, scene, model, camera: new PerspectiveCamera() };
  return { ctx: ctx as unknown as SceneContext, calls };
}
it('asks for the shaders of the house together, once and for the target it draws to', () => {
  const black = 'rgb(0, 0, 0)';
  vi.stubGlobal('getComputedStyle', () => ({
    backgroundColor: black,
    borderTopColor: black,
    color: black,
  }));
  const { ctx, calls } = context();
  const pipeline = new RenderPipeline(ctx);
  pipeline.render();
  pipeline.render();
  expect(calls).toEqual(['ask picture', 'draw picture', 'draw picture']);
});
