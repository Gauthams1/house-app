import { expect, it, vi } from 'vitest';
import { Group, Mesh, PointLight, Scene } from 'three';
import type { Material } from 'three';
import { villaState } from './meshes/large-building-fixture';
import type { BuildingView } from './scene-types';
import { updateScene } from './update-scene';
vi.mock('./load-model', () => ({
  loadModel: (): Promise<never> => new Promise(() => undefined),
}));
const actions = { furniture: vi.fn() };
interface Villa {
  ctx: Parameters<typeof updateScene>[0];
  show: (view: BuildingView, level?: string) => void;
}
function villa(): Villa {
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 };
  const project = villaState('exterior');
  const show = (buildingView: BuildingView, activeLevel = 'G'): void => {
    updateScene(ctx, { ...project, buildingView, activeLevel }, actions);
  };
  show('exterior');
  return { ctx, show };
}
function lamps(model: Group): PointLight[] {
  const found: PointLight[] = [];
  model.traverseVisible((o) => {
    if (o instanceof PointLight) found.push(o);
  });
  return found;
}
function wallsOf(model: Group): Material[] {
  const found: Material[] = [];
  model.traverse((o) => {
    if (o instanceof Mesh && o.userData['wall'] === true)
      found.push(...[o.material as Material | Material[]].flat());
  });
  return found;
}
it('keeps the number of lights in every view, so no material is prepared again', () => {
  const { ctx, show } = villa();
  const full = lamps(ctx.model).map((lamp) => lamp.intensity);
  expect(full.length).toBeGreaterThan(0);
  for (const view of ['cutaway', 'interior', 'section', 'stacked', 'roof'] as const) {
    show(view);
    expect(lamps(ctx.model)).toHaveLength(full.length);
  }
  show('active', 'B1');
  expect(lamps(ctx.model).every((lamp) => lamp.intensity === 0)).toBe(true);
  show('exterior');
  expect(lamps(ctx.model).map((lamp) => lamp.intensity)).toEqual(full);
});
it('builds nothing again for another view or another floor', () => {
  const { ctx, show } = villa();
  const built = [...ctx.model.children];
  for (const view of ['cutaway', 'interior', 'section', 'stacked', 'active'] as const)
    show(view, 'L1');
  expect(ctx.model.children).toEqual(built);
});
it('cuts the house in the section and closes it again', () => {
  const { ctx, show } = villa();
  expect(wallsOf(ctx.model).length).toBeGreaterThan(50);
  show('section');
  expect(wallsOf(ctx.model).every((m) => m.clippingPlanes?.length === 1)).toBe(true);
  show('exterior');
  expect(wallsOf(ctx.model).every((m) => !m.clippingPlanes)).toBe(true);
});
it('looks through the walls in the cutaway only', () => {
  const { ctx, show } = villa();
  const before = wallsOf(ctx.model).map((m) => m.opacity);
  show('cutaway');
  expect(wallsOf(ctx.model).every((m) => m.transparent && m.opacity === 0.35)).toBe(true);
  show('exterior');
  expect(wallsOf(ctx.model).map((m) => m.opacity)).toEqual(before);
});
