import { expect, it } from 'vitest';
import {
  buildingCommandIssued,
  createEditorStore,
  editUndone,
} from '@house/editor-state';
import type { Building, BuildingCommand, ModelElement } from '@house/project-model';
import {
  MAX_BATCH_PLANTS,
  moveCommand,
  placeCommands,
  plantsIn,
  removeCommand,
  species,
} from './plants';
import { defaultScatter, planScatter } from './scatter-plan';

type Store = ReturnType<typeof createEditorStore>;

function first<T>(list: T[]): T {
  const item = list[0];
  if (item === undefined) throw new Error('expected an item');
  return item;
}

function setup(): { store: Store; building: Building } {
  const store = createEditorStore();
  const { revision } = store.getState().workspace;
  store.dispatch(buildingCommandIssued({ revision, command: { type: 'initialize' } }));
  const { building } = store.getState().workspace;
  if (!building) throw new Error('building expected');
  return { store, building };
}

function issue(store: Store, command: BuildingCommand): void {
  const { revision } = store.getState().workspace;
  store.dispatch(buildingCommandIssued({ revision, command }));
}

const asset = first(species);
const plants = (store: Store): ModelElement[] =>
  plantsIn(store.getState().workspace.elements);

function scatterBatch(store: Store, building: Building, count: number): void {
  const { elements } = store.getState().workspace;
  const settings = { ...defaultScatter, count };
  const points = planScatter(building, elements, asset, settings);
  issue(store, {
    type: 'batch',
    commands: placeCommands(elements, asset, 'G', points),
  });
}

it('lists catalog Vegetation species only', (): void => {
  expect(species.length).toBeGreaterThan(0);
  expect(species.every((a): boolean => a.category === 'Vegetation')).toBe(true);
});

it('commits a scatter as one Undo', (): void => {
  const { store, building } = setup();
  const before = store.getState().workspace;
  scatterBatch(store, building, 12);
  const after = store.getState().workspace;
  expect(after.commandError).toBe('');
  expect(plants(store)).toHaveLength(12);
  expect(after.past).toHaveLength(before.past.length + 1);
  store.dispatch(editUndone());
  expect(store.getState().workspace.elements).toEqual(before.elements);
});

it('keeps every scattered plant inside the plot and off the building', (): void => {
  const { store, building } = setup();
  scatterBatch(store, building, 12);
  const { footprint: f, plot } = building;
  for (const plant of plants(store)) {
    expect(plant.x - asset.width / 2).toBeGreaterThanOrEqual(0);
    expect(plant.x + asset.width / 2).toBeLessThanOrEqual(plot.width);
    expect(plant.y - asset.depth / 2).toBeGreaterThanOrEqual(0);
    expect(plant.y + asset.depth / 2).toBeLessThanOrEqual(plot.depth);
    const inside =
      plant.x > f.x &&
      plant.x < f.x + f.width &&
      plant.y > f.y &&
      plant.y < f.y + f.depth;
    expect(inside).toBe(false);
  }
});

it('repeats: same seed and document give the same plants', (): void => {
  const a = setup();
  const b = setup();
  scatterBatch(a.store, a.building, 8);
  scatterBatch(b.store, b.building, 8);
  expect(plants(a.store)).toEqual(plants(b.store));
});

it('caps a batch at 100 commands', (): void => {
  const points = Array.from({ length: 80 }, (_, i) => ({ x: 1 + i * 0.1, y: 1 }));
  expect(placeCommands([], asset, 'G', points)).toHaveLength(MAX_BATCH_PLANTS * 2);
});

it('moves a plant and rejects a move outside the plot', (): void => {
  const { store, building } = setup();
  scatterBatch(store, building, 1);
  const plant = first(plants(store));
  issue(store, moveCommand(plant, { x: 22 }));
  expect(first(plants(store)).x).toBe(22);
  issue(store, moveCommand(plant, { x: 99 }));
  expect(store.getState().workspace.commandError).not.toBe('');
  expect(first(plants(store)).x).toBe(22);
});

it('removes a plant', (): void => {
  const { store, building } = setup();
  scatterBatch(store, building, 1);
  issue(store, removeCommand(first(plants(store))));
  expect(plants(store)).toHaveLength(0);
});
