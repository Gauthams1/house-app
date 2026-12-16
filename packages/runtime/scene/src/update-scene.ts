import { resolveSceneAsset } from './proxy-kind';
import { explicitWallMesh } from './meshes/explicit-wall-mesh';
import { requestShadowRefresh } from './shadow-refresh';
import { queueModel } from './scene-model-loader';
import { updateSiteGround } from './meshes/site-ground';
import { targetDaylight } from './daylight-target';
import { updateProxyLayer } from './proxy-layer';
import { circulationMesh } from './meshes/circulation-mesh';
import { applyBuildingView } from './building-view';
import type { Element } from '@house/editor-state';
import { resolveOpening } from '@house/project-model';
import { Group } from 'three';
import type { Object3D } from 'three';
import type { SceneContext, SpatialViewState, SceneActions } from './scene-types';
import { roomMesh } from './meshes/room-mesh';
import { objectMesh } from './meshes/object-mesh';
import { tagGroup } from './meshes/mesh-tools';
import { disposeObject } from './dispose';
import { sceneAppearance } from './scene-runtime';
import { sceneKey } from './scene-key';
import { applyDuskLights, applySiteEnvironment } from './site-environment';
import { applyMountains } from './site-backdrop';
const indices = new WeakMap<Group, Map<string, Object3D>>();
type ModelContext = Pick<SceneContext, 'model' | 'scene' | 'generation'>;
export function updateScene(
  ctx: ModelContext,
  state: SpatialViewState,
  actions: SceneActions,
): void {
  indices.set(
    ctx.model,
    new Map(ctx.model.children.map((group): [string, Object3D] => [group.name, group])),
  );
  ctx.model.userData['view'] = state.buildingView;
  const grid = ctx.scene.getObjectByName('drawing-grid');
  if (grid) grid.visible = state.buildingView === 'active';
  targetDaylight(ctx.scene, state);
  requestShadowRefresh(ctx.model);
  removeMissing(ctx, state);
  sceneLook(ctx, state);
  for (const source of state.elements) updateElement(ctx, state, source, actions);
  updateSiteLayers(ctx.model, state);
}
function sceneLook(ctx: ModelContext, state: SpatialViewState): void {
  sceneAppearance(ctx, state.dark);
  applySiteEnvironment(ctx, state.building?.site);
  applyDuskLights(ctx.scene, state.building?.site, state.building);
  applyMountains(ctx.scene, state.building?.site, state.building);
}
function updateElement(
  ctx: ModelContext,
  state: SpatialViewState,
  source: Element,
  actions: SceneActions,
): void {
  const e = resolveSceneAsset(resolveOpening(source, state.elements));
  const key = sceneKey(e, state);
  const existing = indices.get(ctx.model)?.get(e.id);
  if (existing instanceof Group && existing.userData['sceneKey'] === key) {
    refreshElement(ctx, existing as Group, { e, state }, actions);
    return;
  }
  if (existing) removeGroup(ctx, existing);
  installElement(ctx, createGroup(e, state, key), e, actions);
}
function createGroup(e: Element, state: SpatialViewState, key: string): Group {
  const group =
    e.kind === 'room'
      ? roomMesh(
          e,
          state.allElements ?? state.elements,
          state.mode === 'move' && state.selected === e.id,
          {
            repeat: state.textureRepeat,
            building: state.building,
          },
        )
      : e.circulation
        ? circulationMesh(e, state)
        : nonRoomMesh(e, state);
  applyBuildingView(group, e, state);
  group.userData['sceneKey'] = key;
  group.userData['site'] = e.architecture?.anchor === 'site' || e.kind === 'ramp';
  tagGroup(group, e.id);
  return group;
}
function removeGroup(ctx: ModelContext, group: import('three').Object3D): void {
  ctx.model.remove(group);
  disposeObject(group);
}

function removeMissing(ctx: ModelContext, state: SpatialViewState): void {
  const ids = new Set(state.elements.map((e): string => e.id));
  for (const group of [...ctx.model.children]) {
    if (ids.has(group.name) || ['__proxy_layer', '__site_ground'].includes(group.name))
      continue;
    removeGroup(ctx, group);
  }
}

function updateSiteLayers(model: Group, state: SpatialViewState): void {
  updateProxyLayer(model, state);
  updateSiteGround(model, state);
}

function refreshElement(
  ctx: ModelContext,
  group: Group,
  value: { e: Element; state: SpatialViewState },
  actions: SceneActions,
): void {
  applyBuildingView(group, value.e, value.state);
  queueModel(ctx, group, value.e, actions);
}

function installElement(
  ctx: ModelContext,
  group: Group,
  e: Element,
  actions: SceneActions,
): void {
  ctx.model.add(group);
  queueModel(ctx, group, e, actions);
}

function nonRoomMesh(e: Element, state: SpatialViewState): Group {
  const selected = state.mode === 'move' && state.selected === e.id;
  return e.architecture?.type === 'wall'
    ? explicitWallMesh(e, state.allElements ?? state.elements, selected)
    : objectMesh(e, selected);
}
