import { defaultRenderSettings } from '@house/project-model';
import type { RenderSettings, Site } from '@house/project-model';
import { DirectionalLight, MathUtils } from 'three';
import type { Scene } from 'three';
import type { SceneContext } from './scene-types';
import { changeOpening } from './camera-shot';
import { renderQuality } from './render-quality';
import { applySunLight, siteLook } from './render-lighting';
import { requestRedraw, requestShadows } from './redraw';
import { updateSurfaceAppearance } from './surfaces/surface-appearance';
const settings = new WeakMap<Scene, RenderSettings>();
/** The settings in force. The time of day of a project overrules sun and sky. */
export function currentRenderSettings(scene: Scene): RenderSettings {
  const stored = settings.get(scene) ?? defaultRenderSettings;
  return siteLook(scene.userData['site'] as Site | undefined, stored);
}
export function applyRenderSettings(ctx: SceneContext, stored: RenderSettings): void {
  const previous = settings.get(ctx.scene);
  settings.set(ctx.scene, stored);
  const value = currentRenderSettings(ctx.scene);
  ctx.renderer.toneMappingExposure = 2 ** value.exposure;
  changeOpening(ctx, value.fov);
  applyLight(ctx, value);
  const quality = previous?.quality !== value.quality;
  if (quality) applyQuality(ctx, value);
  if (quality || previous.texture !== value.texture) updateSurfaceAppearance(ctx, value);
  requestRedraw(ctx.model);
}
/** Light of the sky, and the sun. */
export function applyLight(
  ctx: Pick<SceneContext, 'scene' | 'model'>,
  value: RenderSettings,
): void {
  ctx.scene.environmentIntensity = value.environment;
  ctx.scene.environmentRotation.y = MathUtils.degToRad(value.rotation);
  applySunLight(ctx, value);
}
function applyQuality(ctx: SceneContext, value: RenderSettings): void {
  const quality = renderQuality[value.quality];
  ctx.renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality.ratio));
  ctx.renderer.transmissionResolutionScale = quality.transmission;
  const sun = ctx.scene.getObjectByName('residential-sun');
  if (sun instanceof DirectionalLight) resizeShadow(sun, quality.shadow);
  ctx.renderer.domElement.dataset['quality'] = value.quality;
  requestShadows(ctx.model);
}
function resizeShadow(sun: DirectionalLight, size: number): void {
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  sun.shadow.mapSize.set(size, size);
}
