import {
  AmbientLight,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  PCFShadowMap,
  ACESFilmicToneMapping,
  SRGBColorSpace,
} from 'three';
import type { Scene, Sphere, WebGLRenderer } from 'three';
import type { RenderSettings, Site } from '@house/project-model';
import type { SceneContext } from './scene-types';
import { requestShadows } from './redraw';
export function configureRenderer(renderer: WebGLRenderer): void {
  renderer.localClippingEnabled = true;
  renderer.info.autoReset = false;
  renderer.transmissionResolutionScale = 0.5;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = PCFShadowMap;
}
export function addDaylight(scene: Scene): void {
  const sun = new DirectionalLight(0xffedce, 2.6);
  sun.name = 'residential-sun';
  sun.position.set(-12, 28, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(
    new AmbientLight(0xffffff, 0.08),
    new HemisphereLight(0xdce9ff, 0x9c8967, 0.5),
    sun,
    sun.target,
  );
}
/** Points the sun at what is in view, and lets its shadows cover that and no more. */
export function aimDaylight(scene: Scene, { center, radius }: Sphere): void {
  const sun = scene.getObjectByName('residential-sun');
  if (!(sun instanceof DirectionalLight)) return;
  const span = Math.max(4, radius * 1.02);
  const towards = sun.position.clone().sub(sun.target.position).normalize();
  sun.target.position.copy(center);
  sun.position.copy(center).addScaledVector(towards, span + 10);
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near: 1,
    far: span * 2 + 20,
  });
  sun.shadow.camera.updateProjectionMatrix();
}
export interface TimeLook {
  sun: number;
  azimuth: number;
  elevation: number;
  environment: number;
  sunColor: number;
  fog: number;
  hemiSky: number;
  hemiGround: number;
  hemi: number;
}
/** Sun, sky and haze for each time of day; azimuth is degrees clockwise from north. */
export const timeLooks: Record<Site['timeOfDay'], TimeLook> = {
  golden: {
    sun: 3.6,
    azimuth: 250,
    elevation: 14,
    environment: 0.45,
    sunColor: 0xffbf80,
    fog: 0xe9c7a2,
    hemiSky: 0x9fb3da,
    hemiGround: 0x6e5238,
    hemi: 0.35,
  },
  midday: {
    sun: 3.2,
    azimuth: 200,
    elevation: 68,
    environment: 0.8,
    sunColor: 0xfff4e2,
    fog: 0xd8e6f1,
    hemiSky: 0xbcd4f0,
    hemiGround: 0xa8977a,
    hemi: 0.55,
  },
  dusk: {
    sun: 0.9,
    azimuth: 262,
    elevation: 5,
    environment: 0.3,
    sunColor: 0xff9a64,
    fog: 0x7a6076,
    hemiSky: 0x6277b0,
    hemiGround: 0x2b2530,
    hemi: 0.3,
  },
};
/** Render settings with the time of day of the project laid over sun and sky. */
export function siteLook(site: Site | undefined, value: RenderSettings): RenderSettings {
  if (!site) return value;
  const { sun, azimuth, elevation, environment } = timeLooks[site.timeOfDay];
  return { ...value, sun, azimuth, elevation, environment };
}
/** Sets the sun. Its shadows are drawn again only when it moved. */
export function applySunLight(
  { scene, model }: Pick<SceneContext, 'scene' | 'model'>,
  value: Pick<RenderSettings, 'sun' | 'azimuth' | 'elevation'>,
): void {
  const sun = scene.getObjectByName('residential-sun');
  if (!(sun instanceof DirectionalLight)) return;
  sun.intensity = value.sun;
  const place = `${String(value.azimuth)}|${String(value.elevation)}`;
  if (sun.userData['place'] === place) return;
  sun.userData['place'] = place;
  // Azimuth runs clockwise from north, which is up on the plan.
  sun.position
    .setFromSphericalCoords(
      40,
      MathUtils.degToRad(90 - value.elevation),
      MathUtils.degToRad(180 - value.azimuth),
    )
    .add(sun.target.position);
  requestShadows(model);
}
