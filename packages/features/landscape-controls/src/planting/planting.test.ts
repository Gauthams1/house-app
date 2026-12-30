import { expect, it } from 'vitest';
import {
  buildingCommandIssued,
  createEditorStore,
  editUndone,
  projectFileOpened,
} from '@house/editor-state';
import { defaultBuilding, objectBox } from '@house/project-model';
import type { Building, BuildingCommand, ModelElement } from '@house/project-model';
import { MAX_BATCH_PLANTS, placeCommands, species } from './plants';
import { defaultScatter, planScatter, takenGround } from './scatter-plan';

/** Plot 24 × 20 m, house 16 × 12 m at 2, 2. */
const building: Building = defaultBuilding();
const plant = species.find((asset) => asset.width < 1.5) ?? species[0];
if (!plant) throw new Error('The library has no plants');
const path: ModelElement = {
  ...{ id: 'C1', name: 'Path', kind: 'component', material: 'stone', levelId: 'G' },
  ...{ x: 18.8, y: 0, width: 5.2, depth: 12, rotation: 0 },
  architecture: { type: 'path', offset: 0, anchor: 'site' },
};

it('plants them all in one step', (): void => {
  const store = createEditorStore();
  const now = (): ReturnType<typeof store.getState>['workspace'] =>
    store.getState().workspace;
  const issue = (command: BuildingCommand): void => {
    store.dispatch(buildingCommandIssued({ revision: now().revision, command }));
  };
  issue({ type: 'initialize' });
  const { elements } = now();
  const points = planScatter(building, elements, plant, defaultScatter);
  issue({ type: 'batch', commands: placeCommands(elements, plant, 'G', points) });
  expect(now().elements).toHaveLength(elements.length + 8);
  store.dispatch(editUndone());
  expect(now().elements).toEqual(elements);
});

it('keeps plants on the plot, off the house and off paths', (): void => {
  const settings = { count: MAX_BATCH_PLANTS, gap: 0 };
  const points = planScatter(building, [path], plant, settings);
  expect(points.length).toBeGreaterThan(20);
  for (const { x, y } of points) {
    expect(x).toBeGreaterThan(0);
    expect(y).toBeLessThan(20);
    expect(x > 1.4 && x < 18.6 && y > 1.4 && y < 14.6).toBe(false);
    expect(x > 18.8 && y < 12).toBe(false);
  }
});

it('sees what stands on the ground, but not what it can grow under', (): void => {
  const part = (type: 'canopy' | 'lawn' | 'gate', levelId = 'G'): ModelElement => ({
    ...{ ...path, id: type, levelId },
    architecture: { type, offset: 0, anchor: 'site' },
  });
  const elements = [part('canopy'), part('lawn'), part('gate'), part('gate', 'L1')];
  expect(takenGround(building, elements)).toHaveLength(2);
});

it('fills only the part of the plot that you choose, and keeps the space', (): void => {
  const area = { x: 0, y: 15, width: 24, depth: 5 };
  const points = planScatter(building, [], plant, { count: 6, gap: 1, area });
  const apart = Math.max(plant.width, plant.depth) + 1;
  expect(points).toHaveLength(6);
  for (const [i, a] of points.entries()) {
    expect(a.y).toBeGreaterThan(15);
    for (const b of points.slice(i + 1))
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(apart);
  }
});

it('finds another arrangement the next time, clear of the first plants', (): void => {
  const first = planScatter(building, [], plant, defaultScatter);
  const standing = first.map((at, i): ModelElement => ({
    ...{ id: `F${String(i)}`, name: 'Plant', kind: 'furniture', material: 'stone' },
    ...{ ...at, width: plant.width, depth: plant.depth, rotation: 0, levelId: 'G' },
  }));
  const next = planScatter(building, standing, plant, defaultScatter);
  expect(next).not.toEqual(first);
  for (const { x, y } of next)
    for (const box of standing.map(objectBox))
      expect(x > box.x && x < box.right && y > box.y && y < box.bottom).toBe(false);
});

it('stops at the most that fit in one step', (): void => {
  const points = Array.from({ length: 80 }, (_, i) => ({ x: 1 + i * 0.1, y: 1 }));
  expect(placeCommands([], plant, 'G', points)).toHaveLength(MAX_BATCH_PLANTS * 2);
});

it('plants on a wide plot where the model can hold a plant', (): void => {
  const store = createEditorStore();
  const wide = { ...building, plot: { ...building.plot, width: 160, depth: 120 } };
  store.dispatch(
    projectFileOpened({ version: 1, name: 'Wide', elements: [], building: wide }),
  );
  const points = planScatter(wide, [], plant, defaultScatter);
  const command: BuildingCommand = {
    type: 'batch',
    commands: placeCommands([], plant, 'G', points),
  };
  const { revision } = store.getState().workspace;
  store.dispatch(buildingCommandIssued({ revision, command }));
  const { commandError, elements } = store.getState().workspace;
  expect([commandError, elements.length]).toEqual(['', 8]);
});
