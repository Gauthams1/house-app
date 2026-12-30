import { resolveSceneAsset } from './proxy-kind';
import { explicitWallMesh } from './meshes/explicit-wall-mesh';
import { modelChanged } from './redraw';
import { queueModel } from './scene-model-loader';
import { updateSiteGround } from './meshes/site-ground';
import { updateProxyLayer } from './proxy-layer';
import { circulationMesh } from './meshes/circulation-mesh';
import { applyBuildingView, cutObject, sectionPlane } from './building-view';
import type { Element } from '@house/editor-state';
import { resolveOpening } from '@house/project-model';
import { Group } from 'three';
import type { Object3D } from 'three';
import type { SceneContext, SpatialViewState, SceneActions } from './scene-types';
import { roomMesh } from './meshes/room-mesh';
import { objectMesh } from './meshes/object-mesh';
import { tagGroup } from './meshes/mesh-tools';
import { disposeObject } from './dispose';
import { sceneKey } from './scene-key';
import { applyDuskLights, applySiteEnvironment } from './site-environment';
import { applyMountains, showBackdrop } from './site-backdrop';
import { showsSite } from './view-rules';
type ModelContext = Pick<SceneContext, 'model' | 'scene' | 'generation'>;
type Loading = Pick<SceneActions, 'furniture'>;
const layers = ['__proxy_layer', '__site_ground'];
/** Brings the model in line with the project and the view. Unchanged shapes stay. */
export function updateScene(
  ctx: ModelContext,
  state: SpatialViewState,
  actions: Loading,
): void {
  look(ctx, state);
  removeMissing(ctx, state);
  buildElements(ctx, state, actions);
  updateProxyLayer(ctx.model, state);
  updateSiteGround(ctx.model, state);
  for (const layer of layers) cutObject(ctx.model.getObjectByName(layer), state);
  modelChanged(ctx.model);
}
function buildElements(
  ctx: ModelContext,
  state: SpatialViewState,
  actions: Loading,
): void {
  const groups = new Map(ctx.model.children.map((g): [string, Object3D] => [g.name, g]));
  for (const source of state.elements) {
    const e = resolveSceneAsset(resolveOpening(source, state.elements));
    queueModel(ctx, elementGroupOf(ctx, groups.get(e.id), e, state), e, actions);
  }
}
/** What the view and the place of the project ask for, apart from its elements. */
function look(ctx: ModelContext, state: SpatialViewState): void {
  const { building, buildingView } = state;
  Object.assign(ctx.model.userData, {
    view: buildingView,
    plane: sectionPlane(state),
    ground: showsSite(state),
  });
  const site = building?.site;
  applySiteEnvironment(ctx, site);
  applyDuskLights(ctx.scene, site, building);
  applyMountains(ctx.scene, site, building);
  const ridge = buildingView === 'exterior' && site?.terrain?.mountains === true;
  showBackdrop(ctx.scene, ridge);
}
function elementGroupOf(
  ctx: ModelContext,
  existing: Object3D | undefined,
  e: Element,
  state: SpatialViewState,
): Group {
  const key = sceneKey(e, state);
  if (existing instanceof Group && existing.userData['sceneKey'] === key) {
    applyBuildingView(existing as Group, e, state);
    return existing as Group;
  }
  if (existing) removeGroup(ctx, existing);
  const group = createGroup(e, state, key);
  ctx.model.add(group);
  return group;
}
function createGroup(e: Element, state: SpatialViewState, key: string): Group {
  const group =
    e.kind === 'room'
      ? roomMesh(e, state.elements, {
          repeat: state.textureRepeat,
          building: state.building,
        })
      : e.circulation
        ? circulationMesh(e, state)
        : e.architecture?.type === 'wall'
          ? explicitWallMesh(e, state.elements)
          : objectMesh(e);
  applyBuildingView(group, e, state);
  group.userData['sceneKey'] = key;
  tagGroup(group, e.id);
  return group;
}
function removeGroup(ctx: ModelContext, group: Object3D): void {
  ctx.model.remove(group);
  disposeObject(group);
}
function removeMissing(ctx: ModelContext, state: SpatialViewState): void {
  const ids = new Set([...layers, ...state.elements.map((e): string => e.id)]);
  for (const group of [...ctx.model.children])
    if (!ids.has(group.name)) removeGroup(ctx, group);
}
