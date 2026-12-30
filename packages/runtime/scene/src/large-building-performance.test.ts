import type { SpatialViewState, SceneContext } from './scene-types';
import { expect, it, vi } from 'vitest';
import { Group, Scene } from 'three';
import type { Element } from '@house/editor-state';
import { projectFileSchema } from '@house/project-model';
import { largeBuildingFixture } from './meshes/large-building-fixture';
import { updateScene } from './update-scene';
const actions = { furniture: vi.fn() };
it('profiles 1000 elements across four floors with bounded dirty scene updates', (): void => {
  const state = largeBuildingFixture();
  projectFileSchema.parse({
    version: 1,
    name: 'Large fixture',
    elements: state.elements,
    building: state.building,
  });
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 };
  updateScene(ctx, state, actions);
  const retained = new Set(ctx.model.children);
  const samples = Array.from({ length: 20 }, (_, n): number =>
    measureEdit(ctx, state, n),
  ).sort((a, b): number => a - b);
  expect(
    ctx.model.children.filter((g): boolean => Boolean(g.userData['elementId'])),
  ).toHaveLength(1000);
  expect(
    ctx.model.children.filter(
      (g): boolean => Boolean(g.userData['elementId']) && retained.has(g),
    ),
  ).toHaveLength(999);
  console.log(
    JSON.stringify({
      elements: 1000,
      floors: 4,
      samples: 20,
      editCpuP95Ms: samples[19],
      retained: 999,
      heapBytes: process.memoryUsage().heapUsed,
    }),
  );
});

it('builds nothing again when a chair moves', () => {
  const state = largeBuildingFixture();
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 };
  updateScene(ctx, state, actions);
  const kept = [...ctx.model.children];
  const elements = state.elements.map((e): Element =>
    e.id === 'F0' ? { ...e, x: e.x + 0.5 } : e,
  );
  updateScene(ctx, { ...state, elements }, actions);
  expect(ctx.model.children.every((group, i) => group === kept[i])).toBe(true);
});
function measureEdit(
  ctx: Pick<SceneContext, 'model' | 'scene' | 'generation'>,
  state: SpatialViewState,
  n: number,
): number {
  const elements = state.elements.map((e): Element =>
    e.id === 'F0' ? { ...e, width: e.width + (n + 1) * 0.01 } : e,
  );
  const started = performance.now();
  updateScene(ctx, { ...state, elements }, actions);
  return performance.now() - started;
}
