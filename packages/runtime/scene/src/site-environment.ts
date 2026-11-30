import { Color, FogExp2, Group, HemisphereLight, MathUtils, PointLight } from 'three';
import type { Scene } from 'three';
import type { Building, RenderSettings, Site } from '@house/project-model';
import type { SceneContext } from './scene-types';
import { applySunLight, currentRenderSettings } from './render-settings';
import { applySky } from './site-backdrop';
import { disposeObject } from './dispose';

type Time = Site['timeOfDay'];
export interface TimeLook {
  sun: number;
  azimuth: number;
  elevation: number;
  environment: number;
  sunColor: number;
  sky: number;
  fog: number;
  hemiSky: number;
  hemiGround: number;
  hemi: number;
}
/** Sun, sky and haze for each time of day; azimuth is degrees clockwise from north. */
export const timeLooks: Record<Time, TimeLook> = {
  golden: {
    sun: 3.6,
    azimuth: 250,
    elevation: 14,
    environment: 0.45,
    sunColor: 0xffbf80,
    sky: 0xe3b98a,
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
    sky: 0xb9d4ee,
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
    sky: 0x6a5a82,
    fog: 0x7a6076,
    hemiSky: 0x6277b0,
    hemiGround: 0x2b2530,
    hemi: 0.3,
  },
};
const SITE_KEY = 'siteKey';
const SITE = 'site';
/** User render settings with the project's time of day layered over sun and environment. */
export function withSiteLook(scene: Scene, value: RenderSettings): RenderSettings {
  const site = scene.userData[SITE] as Site | undefined;
  if (!site) return value;
  const look = timeLooks[site.timeOfDay];
  return {
    ...value,
    sun: look.sun,
    azimuth: look.azimuth,
    elevation: look.elevation,
    environment: look.environment,
  };
}
type Colours = Pick<TimeLook, 'sunColor' | 'hemiSky' | 'hemiGround' | 'hemi'>;
const LEGACY: Colours = {
  sunColor: 0xffedce,
  hemiSky: 0xdce9ff,
  hemiGround: 0x9c8967,
  hemi: 0.5,
};
function lightColours(scene: Scene, look: Colours): void {
  const sun = scene.getObjectByName('residential-sun');
  if (sun && 'color' in sun) (sun.color as Color).setHex(look.sunColor);
  scene.traverse((o): void => {
    if (!(o instanceof HemisphereLight)) return;
    o.color.setHex(look.hemiSky);
    o.groundColor.setHex(look.hemiGround);
    o.intensity = look.hemi;
  });
}
function atmosphere(scene: Scene, site: Site, look: TimeLook): void {
  scene.background = new Color(look.sky);
  applySky(scene, site.timeOfDay);
  const density = 0.0004 + site.haze * 0.006;
  scene.fog = site.haze > 0 ? new FogExp2(look.fog, density) : null;
}
function environment(
  ctx: Pick<SceneContext, 'scene' | 'model'>,
  value: RenderSettings,
): void {
  ctx.scene.environmentIntensity = value.environment;
  ctx.scene.environmentRotation.y = MathUtils.degToRad(value.rotation);
  applySunLight(ctx, value);
}
function siteLighting(ctx: Pick<SceneContext, 'scene' | 'model'>, site: Site): void {
  const look = timeLooks[site.timeOfDay];
  atmosphere(ctx.scene, site, look);
  lightColours(ctx.scene, look);
  environment(ctx, withSiteLook(ctx.scene, currentRenderSettings(ctx.scene)));
}
function legacyLighting(ctx: Pick<SceneContext, 'scene' | 'model'>): void {
  applySky(ctx.scene, undefined);
  ctx.scene.fog = null;
  lightColours(ctx.scene, LEGACY);
  environment(ctx, currentRenderSettings(ctx.scene));
}
/** Applies the project's site lighting to the scene; cheap and idempotent per site value. */
export function applySiteEnvironment(
  ctx: Pick<SceneContext, 'scene' | 'model'>,
  site: Site | undefined,
): void {
  const key = site ? `${site.ground}|${site.timeOfDay}|${String(site.haze)}` : '';
  if (ctx.scene.userData[SITE_KEY] === key) return;
  ctx.scene.userData[SITE_KEY] = key;
  ctx.scene.userData[SITE] = site;
  if (site) siteLighting(ctx, site);
  else legacyLighting(ctx);
}

const DUSK = '__dusk_lights';
const DUSK_KEY = 'duskKey';
/** Hard cap on warm lights so dusk stays cheap on large plots. */
export const DUSK_LIGHT_LIMIT = 4;
const WARM = 0xffb36b;
const SPOTS: [number, number][] = [
  [0.25, 0.3],
  [0.75, 0.3],
  [0.25, 0.7],
  [0.75, 0.7],
];

function groundLevel(building: Building): { elevation: number; height: number } {
  const level = building.levels.find((l) => l.kind === 'ground') ?? building.levels[0];
  return { elevation: level?.elevation ?? 0, height: level?.height ?? 2.8 };
}
function lightKey(building: Building): string {
  return JSON.stringify([building.footprint, groundLevel(building)]);
}
function createLights(building: Building): Group {
  const group = new Group();
  group.name = DUSK;
  const { footprint } = building;
  const { elevation, height } = groundLevel(building);
  for (const [u, v] of SPOTS.slice(0, DUSK_LIGHT_LIMIT)) {
    const light = new PointLight(WARM, 9, 11, 2);
    light.position.set(
      footprint.x + footprint.width * u,
      elevation + height * 0.8,
      footprint.y + footprint.depth * v,
    );
    group.add(light);
  }
  return group;
}
function removeDusk(scene: Scene): void {
  const current = scene.getObjectByName(DUSK);
  if (!current) return;
  scene.remove(current);
  disposeObject(current);
  scene.userData[DUSK_KEY] = '';
}
/** Warm interior lights, only at dusk; at most DUSK_LIGHT_LIMIT, rebuilt when the footprint changes. */
export function applyDuskLights(
  scene: Scene,
  site: Site | undefined,
  building: Building | undefined,
): void {
  if (site?.timeOfDay !== 'dusk' || !building) {
    removeDusk(scene);
    return;
  }
  const key = lightKey(building);
  if (scene.getObjectByName(DUSK) && scene.userData[DUSK_KEY] === key) return;
  removeDusk(scene);
  scene.userData[DUSK_KEY] = key;
  scene.add(createLights(building));
}
