import { beforeEach, expect, it, vi } from 'vitest';
import { Scene, Texture, WebGLRenderTarget } from 'three';
import type { SceneContext } from './scene-types';
import { environmentLight } from './environment-light';
const mocks = vi.hoisted(() => ({
  load: vi.fn(),
  fromScene: vi.fn(),
  fromEquirectangular: vi.fn(),
  dispose: vi.fn(),
}));
vi.mock('three', async (original) => {
  const actual = await original<typeof import('three')>();
  return {
    ...actual,
    PMREMGenerator: class {
      fromScene = mocks.fromScene;
      fromEquirectangular = mocks.fromEquirectangular;
      dispose = mocks.dispose;
    },
  };
});
vi.mock('three/addons/loaders/HDRLoader.js', () => ({
  HDRLoader: class {
    load = mocks.load;
  },
}));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.fromScene.mockReturnValue(new WebGLRenderTarget(4, 4));
});
function context(): SceneContext {
  return {
    scene: new Scene(),
    renderer: { domElement: { dataset: {} } },
  } as unknown as SceneContext;
}
it('disposes a late HDR without reinstalling environment after scene unmount', () => {
  const ctx = context(),
    stop = environmentLight(ctx),
    hdr = new Texture();
  const dispose = vi.spyOn(hdr, 'dispose');
  const loaded = mocks.load.mock.calls[0]?.[1] as (t: Texture) => void;
  stop();
  loaded(hdr);
  expect(ctx.scene.environment).toBe(null);
  expect(mocks.fromEquirectangular).not.toHaveBeenCalled();
  expect(dispose).toHaveBeenCalledOnce();
});
it('installs the offline HDR and disposes its owned PMREM target', () => {
  const ctx = context(),
    target = new WebGLRenderTarget(4, 4);
  const dispose = vi.spyOn(target, 'dispose');
  mocks.fromEquirectangular.mockReturnValue(target);
  const stop = environmentLight(ctx);
  const loaded = mocks.load.mock.calls[0]?.[1] as (t: Texture) => void;
  loaded(new Texture());
  expect(ctx.scene.environment).toBe(target.texture);
  expect(ctx.renderer.domElement.dataset['environment']).toBe('preserved-hdr');
  stop();
  expect(dispose).toHaveBeenCalledOnce();
});
