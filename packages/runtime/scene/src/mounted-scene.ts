import { environmentLight } from './environment-light';
import { contextFeedback } from './context-feedback';
import type { SceneContext, SpatialViewState, SceneActions } from './scene-types';
import { createScene, animateScene } from './scene-runtime';
import { bindPointer } from './pointer-controller';
import { updateScene } from './update-scene';
import { fitScene } from './fit-scene';
import { disposeObject } from './dispose';
import { clearSurfaceTextures } from './surfaces/surface-textures';
export interface MountedScene {
  ctx: SceneContext;
  dispose: () => void;
}
export function mountScene(
  canvas: HTMLCanvasElement,
  state: () => SpatialViewState,
  actions: SceneActions,
): MountedScene {
  const ctx = createScene(canvas);
  updateScene(ctx, state(), actions);
  fitScene(ctx, state().buildingView);
  const stopEnvironment = environmentLight(ctx);
  const stop = animateScene(ctx);
  const unbind = bindPointer(ctx, state, actions);
  const stopFeedback = contextFeedback(canvas, actions);
  return {
    ctx,
    dispose: (): void => {
      unbind();
      stopFeedback();
      stop();
      stopEnvironment();
      ctx.generation += 1;
      ctx.controls.dispose();
      disposeObject(ctx.scene);
      clearSurfaceTextures();
      ctx.renderer.dispose();
    },
  };
}
