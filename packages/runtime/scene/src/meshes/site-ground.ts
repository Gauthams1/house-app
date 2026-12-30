import {
  BoxGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from 'three';
import { groundGeometry } from './site-terrain-geometry';
import { pitGeometry } from './site-ground-geometry';
import { surfaceMaterial } from '../surfaces/surface-material';
import type { SpatialViewState } from '../scene-types';
import { disposeObject } from '../dispose';
import { showsSite } from '../view-rules';
export function updateSiteGround(model: Group, state: SpatialViewState): void {
  const plot = state.building?.plot;
  const current = model.getObjectByName('__site_ground');
  const key = groundKey(state);
  if (current && current.userData['siteKey'] !== key) {
    model.remove(current);
    disposeObject(current);
  }
  if (!plot) return;
  const ground = model.getObjectByName('__site_ground') ?? createGround(state, key);
  ground.visible = showsSite(state);
  if (!ground.parent) model.add(ground);
}
function createGround(state: SpatialViewState, key: string): Group {
  const group = new Group();
  group.name = '__site_ground';
  group.position.y = -0.2;
  group.userData = { site: true, siteKey: key };
  group.add(gradeSurface(state, false), gradeSurface(state, true));
  group.add(earth(state), ...pitWalls(state));
  return group;
}
/**
 * The plot is a thin sheet. Seen from outside, its edge hides what lies under it, without
 * a colour of its own: the table shows there. From inside nothing is hidden.
 */
function earth(state: SpatialViewState): Mesh {
  const { width, depth } = state.building?.plot ?? { width: 1, depth: 1 };
  const deep = 12;
  const sides = new BoxGeometry(width, deep, depth);
  sides.setIndex([...(sides.index?.array ?? [])].filter((_, i) => i < 12 || i >= 24));
  sides.translate(width / 2, -deep / 2 - 0.03, depth / 2);
  const mesh = new Mesh(sides, new MeshBasicMaterial({ colorWrite: false }));
  mesh.name = 'earth';
  mesh.renderOrder = -10;
  mesh.raycast = (): void => undefined;
  return mesh;
}
function pitWalls(state: SpatialViewState): Mesh[] {
  const pit = pitGeometry(state);
  if (!pit) return [];
  const walls = new Mesh(pit, surfaceMaterial('SURF-concrete'));
  walls.name = 'pit-walls';
  walls.position.y = -0.03;
  walls.receiveShadow = true;
  walls.raycast = (): void => undefined;
  return [walls];
}
function gradeSurface(state: SpatialViewState, skin: boolean): Mesh {
  const material = skin
    ? new MeshStandardMaterial({
        color: 0x7a8672,
        roughness: 1,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: DoubleSide,
      })
    : surfaceMaterial(desert(state) ? 'SURF-sand' : 'SURF-grass');
  const mesh = new Mesh(groundGeometry(state), material);
  mesh.name = skin ? 'grade-skin' : 'grade-base';
  mesh.position.y = skin ? 0 : -0.025;
  mesh.receiveShadow = !skin;
  mesh.material.side = DoubleSide;
  if (!skin) mesh.material.color.setHex(desert(state) ? 0xf2e2c6 : 0x85917d);
  mesh.raycast = (): void => undefined;
  return mesh;
}

const desert = (state: SpatialViewState): boolean =>
  state.building?.site?.ground === 'desert';
/** Everything that shapes the ground: the plot, ramps, and the drives and rooms below. */
function groundKey(state: SpatialViewState): string {
  const below = (state.building?.levels ?? [])
    .filter((l) => l.elevation < 0)
    .map((l) => l.id);
  const ramps = state.elements.filter((e) => e.kind === 'ramp');
  const pit = state.elements.filter(
    (e) =>
      below.includes(e.levelId ?? 'G') &&
      (e.kind === 'room' || e.architecture?.type === 'apron'),
  );
  return JSON.stringify([
    state.building?.plot,
    state.building?.levels.map((l) => l.elevation),
    state.building?.site?.ground,
    terrainKey(state),
    ramps,
    ramps.length > 0 ? pit : [],
  ]);
}

function terrainKey(state: SpatialViewState): unknown {
  const undulation = state.building?.site?.terrain?.undulation ?? 0;
  return undulation > 0 ? [undulation, state.building?.footprint] : 0;
}
