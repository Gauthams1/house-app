import { Group, PointLight } from 'three';
import type { Scene } from 'three';
import type { Building, Site } from '@house/project-model';
import { disposeObject } from './dispose';

const NAME = '__dusk_lights';
const KEY = 'duskKey';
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
  group.name = NAME;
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
function remove(scene: Scene): void {
  const current = scene.getObjectByName(NAME);
  if (!current) return;
  scene.remove(current);
  disposeObject(current);
  scene.userData[KEY] = '';
}
/** Warm interior lights, only at dusk; at most DUSK_LIGHT_LIMIT, rebuilt when the footprint changes. */
export function applyDuskLights(
  scene: Scene,
  site: Site | undefined,
  building: Building | undefined,
): void {
  if (site?.timeOfDay !== 'dusk' || !building) {
    remove(scene);
    return;
  }
  const key = lightKey(building);
  if (scene.getObjectByName(NAME) && scene.userData[KEY] === key) return;
  remove(scene);
  scene.userData[KEY] = key;
  scene.add(createLights(building));
}
