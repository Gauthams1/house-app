import { defaultRenderSettings } from '@house/project-model';
import type { RenderSettings } from '@house/project-model';
import { DirectionalLight, MathUtils } from 'three';
import type { SceneContext } from './scene-types';
import { renderQuality } from './render-quality';
import { requestShadowRefresh } from './shadow-refresh';
import { updateSurfaceAppearance } from './surfaces/surface-appearance';
import { withSiteLook } from './site-environment';
const settings = new WeakMap<object, RenderSettings>();
export function currentRenderSettings(scene: object): RenderSettings {
  return settings.get(scene) ?? defaultRenderSettings;
}
function remember(scene: object, value: RenderSettings): RenderSettings | undefined {
  const previous = settings.get(scene);
  settings.set(scene, value);
  return previous;
}
export function applyRenderSettings(ctx: SceneContext, stored: RenderSettings): void {
  const previous = remember(ctx.scene, stored);
  const value = withSiteLook(ctx.scene, stored);
  ctx.renderer.toneMappingExposure = 2 ** value.exposure;
  ctx.scene.environmentIntensity = value.environment;
  ctx.scene.environmentRotation.y = MathUtils.degToRad(value.rotation);
  ctx.camera.fov = value.fov;
  ctx.camera.updateProjectionMatrix();
  applySunLight(ctx, value);
  if (previous?.quality !== value.quality) applyQuality(ctx, value);
  updateSurfaceAppearance(ctx, value);
}
export function applySunLight(
  ctx: Pick<SceneContext, 'scene' | 'model'>,
  value: RenderSettings,
): void {
  const sun = ctx.scene.getObjectByName('residential-sun');
  if (!(sun instanceof DirectionalLight)) return;
  const azimuth = MathUtils.degToRad(value.azimuth),
    elevation = MathUtils.degToRad(value.elevation);
  sun.intensity = value.sun;
  sun.position
    .set(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      -Math.cos(azimuth) * Math.cos(elevation),
    )
    .multiplyScalar(40)
    .add(sun.target.position);
  sun.updateMatrixWorld();
  requestShadowRefresh(ctx.model);
}
function applyQuality(ctx: SceneContext, value: RenderSettings): void {
  const quality = renderQuality[value.quality];
  ctx.renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality.ratio));
  ctx.renderer.transmissionResolutionScale = quality.transmission;
  const sun = ctx.scene.getObjectByName('residential-sun');
  if (sun instanceof DirectionalLight) resizeShadow(sun, quality.shadow);
  ctx.renderer.domElement.dataset['quality'] = value.quality;
}
function resizeShadow(sun: DirectionalLight, size: number): void {
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  sun.shadow.mapSize.set(size, size);
  sun.shadow.needsUpdate = true;
}
