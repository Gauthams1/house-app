import type { SceneContext, SceneActions } from './scene-types';
import type { Element } from '@house/editor-state';
import { PointLight } from 'three';
import type { Group } from 'three';
import { applyModelFiltering } from './surfaces/surface-appearance';
import { loadModel } from './load-model';
import { assetFurniture, proxyOnly } from './proxy-kind';
import { disposeObject } from './dispose';
import { tagGroup } from './meshes/mesh-tools';
import { refreshBuildingView } from './building-view';
import { requestShadowRefresh } from './shadow-refresh';
type ModelContext = Pick<SceneContext, 'model' | 'scene' | 'generation'>;
async function addModel(
  ctx: ModelContext,
  group: Group,
  element: Element,
  actions: SceneActions,
): Promise<void> {
  const generation = ctx.generation;
  try {
    const model = await loadModel(element);
    if (!model) throw new Error('No bundled model');
    if (generation !== ctx.generation || group.parent !== ctx.model) {
      disposeObject(model);
      return;
    }
    replaceModel(group, model, element.id, ctx);
    requestShadowRefresh(ctx.model);
  } catch {
    modelFailed(group, element, actions);
  }
}

function replaceModel(group: Group, model: Group, id: string, ctx: ModelContext): void {
  applyModelFiltering(ctx.scene, model);
  const light = group.children.find((child) => child instanceof PointLight);
  if (light) model.add(light);
  group.children.forEach(disposeObject);
  group.clear();
  group.userData['assetState'] = 'ready';
  group.add(model);
  tagGroup(group, id);
  refreshBuildingView(group);
}

export function queueModel(
  ctx: ModelContext,
  group: Group,
  e: Element,
  actions: SceneActions,
): void {
  const supported =
    e.architecture?.type === 'planting' || fixtureModel(e) || furnitureModel(e);
  if (
    supported &&
    group.visible &&
    !['loading', 'ready', 'failed'].includes(String(group.userData['assetState']))
  ) {
    group.userData['assetState'] = 'loading';
    void addModel(ctx, group, e, actions);
  }
}

function modelFailed(group: Group, element: Element, actions: SceneActions): void {
  group.userData['assetState'] = 'failed';
  actions.status(`${element.name}: model unavailable; measured proxy shown.`);
}

function fixtureModel(e: Element): boolean {
  return e.kind === 'component' && (e.assetId === 'LGT-005' || e.assetId === 'SITE-001');
}

function furnitureModel(e: Element): boolean {
  return assetFurniture(e) && !e.assetId?.startsWith('BUILTIN-') && !proxyOnly(e);
}
