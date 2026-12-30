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
import { modelChanged } from './redraw';
import { inPicture } from './scene-bounds';
type ModelContext = Pick<SceneContext, 'model' | 'scene' | 'generation'>;
type Loading = Pick<SceneActions, 'furniture'>;
interface Loads {
  open: number;
  missing: string[];
}
const loads = new WeakMap<Group, Loads>();
/** Asks for the model of an element once. Its measured stand-in shows until then. */
export function queueModel(
  ctx: ModelContext,
  group: Group,
  e: Element,
  actions: Loading,
): void {
  const supported =
    e.architecture?.type === 'planting' || fixtureModel(e) || furnitureModel(e);
  if (!supported || !inPicture(group) || group.userData['assetState']) return;
  group.userData['assetState'] = 'loading';
  showPlant(group, e, false);
  count(ctx, actions, 1);
  void addModel(ctx, group, e, actions);
}
/** The stand-in of a plant is a palm. It shows only where the real plant is missing. */
function showPlant(group: Group, e: Element, shown: boolean): void {
  if (e.architecture?.type !== 'planting') return;
  for (const part of group.children) part.visible = shown;
}
async function addModel(
  ctx: ModelContext,
  group: Group,
  element: Element,
  actions: Loading,
): Promise<void> {
  const { generation } = ctx;
  let missing: string | undefined;
  try {
    const model = await loadModel(element);
    if (!model) throw new Error('No bundled model');
    if (generation !== ctx.generation || group.parent !== ctx.model) disposeObject(model);
    else replaceModel(group, model, element.id, ctx);
  } catch {
    missing = element.name;
    keepStandIn(ctx, group, element);
  }
  if (generation === ctx.generation) count(ctx, actions, -1, missing);
}
function keepStandIn(ctx: ModelContext, group: Group, element: Element): void {
  group.userData['assetState'] = 'failed';
  showPlant(group, element, true);
  modelChanged(ctx.model);
}
function count(
  ctx: ModelContext,
  actions: Loading,
  change: number,
  missing?: string,
): void {
  const now = loads.get(ctx.model) ?? { open: 0, missing: [] };
  const next: Loads = {
    open: now.open + change,
    missing: missing ? [...now.missing, missing] : now.missing,
  };
  // The next batch starts afresh, so a missing file is reported once.
  loads.set(ctx.model, next.open > 0 ? next : { open: 0, missing: [] });
  actions.furniture(next.open, next.missing);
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
  modelChanged(ctx.model);
}
function fixtureModel(e: Element): boolean {
  return e.kind === 'component' && (e.assetId === 'LGT-005' || e.assetId === 'SITE-001');
}
function furnitureModel(e: Element): boolean {
  return assetFurniture(e) && !e.assetId?.startsWith('BUILTIN-') && !proxyOnly(e);
}
