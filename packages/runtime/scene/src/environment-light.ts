import { currentRenderSettings } from './render-settings';
import { PMREMGenerator } from 'three';
import type { WebGLRenderTarget, Texture } from 'three';
import { loadEnvironment } from './load-environment';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { SceneContext } from './scene-types';
import { requestRedraw } from './redraw';
export function environmentLight(ctx: SceneContext): () => void {
  const generator = new PMREMGenerator(ctx.renderer),
    room = new RoomEnvironment();
  // As large as the picture of the sky below, so no material is prepared twice.
  let target: WebGLRenderTarget | undefined = generator.fromScene(room, 0.04, 0.1, 100, {
    size: 512,
  });
  let active = true;
  ctx.scene.environment = target.texture;
  ctx.scene.environmentIntensity = currentRenderSettings(ctx.scene).environment;
  room.dispose();
  const loaded = (hdr: Texture): void => {
    if (active) {
      target?.dispose();
      target = installHDR(ctx, generator, hdr);
    }
    hdr.dispose();
    generator.dispose();
  };
  loadEnvironment(loaded, () => {
    ctx.renderer.domElement.dataset['environment'] = 'studio-fallback';
    generator.dispose();
  });
  return (): void => {
    active = false;
    ctx.scene.environment = null;
    target?.dispose();
    generator.dispose();
  };
}
function installHDR(
  ctx: SceneContext,
  generator: PMREMGenerator,
  hdr: Texture,
): WebGLRenderTarget {
  const target = generator.fromEquirectangular(hdr);
  ctx.scene.environment = target.texture;
  ctx.scene.environmentIntensity = currentRenderSettings(ctx.scene).environment;
  ctx.renderer.domElement.dataset['environment'] = 'preserved-hdr';
  requestRedraw(ctx.model);
  return target;
}
