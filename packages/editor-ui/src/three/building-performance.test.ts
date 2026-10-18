import { expect, it, vi } from 'vitest';
import { Group, Scene } from 'three';
import { defaultBuilding, projectFileSchema } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
import { updateScene } from './update-scene';
function fixture(): SpatialViewState {
  const building = defaultBuilding();
  building.footprint.width = 20;
  building.footprint.depth = 16;
  for (let n = 1; n < 5; n += 1)
    building.levels.push({
      id: `L${String(n)}`,
      name: `Floor ${String(n)}`,
      kind: 'upper',
      elevation: n * 3,
      height: 2.8,
    });
  const elements = Array.from({ length: 100 }, (_, n): Element => ({
    id: `R${String(n)}`,
    name: 'Room',
    kind: 'room',
    x: 2 + (n % 5) * 4,
    y: 2 + (Math.floor(n / 5) % 4) * 4,
    width: 4,
    depth: 4,
    rotation: 0,
    material: 'stone',
    levelId: building.levels[Math.floor(n / 20)]?.id ?? 'G',
  }));
  projectFileSchema.parse({
    version: 1,
    name: 'Performance fixture',
    building,
    elements,
  });
  return {
    building,
    elements,
    allElements: elements,
    selected: '',
    revision: 0,
    readOnly: false,
    mode: 'move',
    dark: false,
    textureRepeat: 1,
    activeLevel: 'G',
    buildingView: 'stacked',
  };
}
it('profiles 100 rooms across five floors and retains 99 meshes for one independent edit', (): void => {
  const state = fixture();
  const ctx = {
    model: new Group(),
    scene: new Scene(),
    generation: 0,
    actions: { select: vi.fn(), commit: vi.fn(), status: vi.fn() },
  };
  const started = performance.now();
  updateScene(ctx, state, ctx.actions);
  const builtMs = performance.now() - started;
  const retained = new Set(
    ctx.model.children.filter((g) => Boolean(g.userData['elementId'])),
  );

  const change = {
    edited: performance.now(),
    elements: state.elements.map((e, n): Element =>
      n === 0 ? { ...e, name: 'Changed room' } : e,
    ),
  };
  updateScene(
    ctx,
    { ...state, elements: change.elements, allElements: change.elements },
    ctx.actions,
  );
  expect(ctx.model.children.filter((g): boolean => retained.has(g))).toHaveLength(99);
  console.log(
    JSON.stringify({
      rooms: 100,
      floors: 5,
      initialCpuMs: builtMs,
      editCpuMs: performance.now() - change.edited,
      retained: 99,
      heapBytes: process.memoryUsage().heapUsed,
    }),
  );
});
