import { FogExp2, Group, HemisphereLight, PointLight } from 'three';
import type { Color, Scene } from 'three';
import type { Building, Site } from '@house/project-model';
import type { SceneContext } from './scene-types';
import { timeLooks } from './render-lighting';
import type { TimeLook } from './render-lighting';
import { applyLight, currentRenderSettings } from './render-settings';
import { applySky } from './site-backdrop';
import { disposeObject } from './dispose';

const SITE_KEY = 'siteKey';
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
  applySky(scene, site.timeOfDay);
  const density = 0.0004 + site.haze * 0.006;
  scene.fog = site.haze > 0 ? new FogExp2(look.fog, density) : null;
}
function siteLighting(ctx: Pick<SceneContext, 'scene' | 'model'>, site: Site): void {
  const look = timeLooks[site.timeOfDay];
  atmosphere(ctx.scene, site, look);
  lightColours(ctx.scene, look);
}
function legacyLighting({ scene }: Pick<SceneContext, 'scene'>): void {
  applySky(scene, undefined);
  scene.fog = null;
  lightColours(scene, LEGACY);
}
/** Applies the project's site lighting to the scene; cheap and idempotent per site value. */
export function applySiteEnvironment(
  ctx: Pick<SceneContext, 'scene' | 'model'>,
  site: Site | undefined,
): void {
  const key = site ? `${site.ground}|${site.timeOfDay}|${String(site.haze)}` : '';
  if (ctx.scene.userData[SITE_KEY] === key) return;
  ctx.scene.userData[SITE_KEY] = key;
  ctx.scene.userData['site'] = site;
  if (site) siteLighting(ctx, site);
  else legacyLighting(ctx);
  applyLight(ctx, currentRenderSettings(ctx.scene));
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
