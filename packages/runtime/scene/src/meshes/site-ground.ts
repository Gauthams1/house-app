import { Group, Mesh, MeshStandardMaterial, DoubleSide } from 'three';
import { groundGeometry } from './site-terrain-geometry';
import { surfaceMaterial } from '../surfaces/surface-material';
import type { SpatialViewState } from '../scene-types';
import { disposeObject } from '../dispose';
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
  ground.visible = visibleGround(state);
  if (!ground.parent) model.add(ground);
}
function createGround(state: SpatialViewState, key: string): Group {
  const group = new Group();
  group.name = '__site_ground';
  group.position.y = -0.2;
  group.userData = { site: true, siteKey: key };
  group.add(gradeSurface(state, false), gradeSurface(state, true));
  return group;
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
function visibleGround(state: SpatialViewState): boolean {
  return ['stacked', 'exterior', 'site'].includes(state.buildingView ?? '');
}

function groundKey(state: SpatialViewState): string {
  return JSON.stringify([
    state.building?.plot,
    state.building?.site?.ground,
    terrainKey(state),
    (state.allElements ?? state.elements).filter((e) => e.kind === 'ramp'),
  ]);
}

function terrainKey(state: SpatialViewState): unknown {
  const undulation = state.building?.site?.terrain?.undulation ?? 0;
  return undulation > 0 ? [undulation, state.building?.footprint] : 0;
}
