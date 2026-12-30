import { expect, it } from 'vitest';
import { componentTypes, defaultBuilding, worldPoint } from '@house/project-model';
import {
  createEditorStore,
  editRedone,
  editUndone,
  partDefaults,
  pieceSetDown,
  workspacePolicyChanged,
} from '../index';
import type { Element } from '../workspace-data';
import type { Piece } from './piece';
import { blankStore, setDown, storeWith, villaStore } from './placing.test-support';
const room = { kind: 'room', x: 4, y: 4, width: 5, depth: 4, material: 'stone' } as const;
const around = (
  setback: number,
): Record<'front' | 'rear' | 'left' | 'right', number> => ({
  front: setback,
  rear: setback,
  left: setback,
  right: setback,
});
const pieces: [string, Piece, object][] = [
  [
    'room',
    { ...room, x: 3, y: 9 },
    {
      id: 'R1',
      name: 'Room 1',
      levelId: 'G',
      height: 3.2,
      finishes: { thickness: 0.16 },
    },
  ],
  [
    'door',
    { kind: 'door', roomId: 'GD', wall: 'west', offset: 1.5, width: 0.9 },
    { name: 'Dining to West passage', opening: { destinationId: 'GP', height: 2.4 } },
  ],
  [
    'window',
    { kind: 'window', roomId: 'G2', wall: 'south', offset: 2, width: 1.2 },
    { name: 'Bedroom 2 glazing', opening: { sill: 0.9, height: 1.2 } },
  ],
  [
    'stair',
    { kind: 'stair', x: 9, y: 16, width: 1.25, depth: 4.3, rotation: 0, to: 'L1' },
    { name: 'Ground to First', circulation: { from: 'G', to: 'L1', landing: 1.2 } },
  ],
  [
    'ramp',
    { kind: 'ramp', x: 20, y: 9, width: 2, depth: 6, rotation: 0, to: 'B1' },
    { name: 'Ground to Basement ramp' },
  ],
  [
    'floor void',
    { kind: 'void', roomId: 'G2', x: 4, y: 11.5, width: 1.5, depth: 1.5 },
    { name: 'Floor void', roomId: 'G2' },
  ],
  [
    'bed',
    { kind: 'object', assetId: 'FUR-006', x: 5, y: 13, rotation: 90 },
    { name: 'Master king bed', roomId: 'G2', x: 5, y: 13, rotation: 90, width: 2.06 },
  ],
  [
    'plant',
    { kind: 'object', assetId: 'VEG-005', x: 24, y: 30, rotation: 0 },
    { name: 'Frangipani tree', levelId: 'G' },
  ],
];
for (const [name, piece, expected] of pieces)
  it(`sets a ${name} down in one step that can be undone and redone`, () => {
    const store = villaStore();
    const before = store.getState().workspace;
    expect(setDown(store, piece)).toMatchObject(expected);
    const after = store.getState().workspace;
    expect(after.past).toHaveLength(before.past.length + 1);
    store.dispatch(editUndone());
    expect(store.getState().workspace.elements).toEqual(before.elements);
    store.dispatch(editRedone());
    expect(store.getState().workspace.elements).toEqual(after.elements);
  });
for (const type of componentTypes)
  it(`sets a ${type} down as a building part`, () => {
    const store = villaStore('L1');
    const { width, depth, anchor } = partDefaults[type];
    const piece = { kind: 'part', type, x: 6, y: 9, width, depth, rotation: 0 } as const;
    expect(setDown(store, piece)).toMatchObject({
      kind: 'component',
      levelId: 'L1',
      width,
      architecture: { type, anchor },
    });
  });
it('puts what belongs on the roof above the rooms of its floor', () => {
  const roof = {
    kind: 'part',
    type: 'roof',
    x: 6,
    y: 9,
    width: 6,
    depth: 5,
    rotation: 0,
  };
  expect(setDown(villaStore('L1'), roof as Piece)).toMatchObject({
    architecture: { offset: 3.05 },
  });
});
it.each([0, 90, 180, 270])('cuts a void into a room turned by %s degrees', (rotation) => {
  const hall: Element = {
    ...{ id: 'R', name: 'Hall', kind: 'room', levelId: 'G', material: 'stone' },
    ...{ x: 10, y: 9, width: 4, depth: 3, rotation },
  };
  const building = defaultBuilding();
  const store = storeWith({ version: 1, name: 'Turned', elements: [hall], building });
  const corner = worldPoint(hall, { x: 1, y: 0.5 });
  const cut = { kind: 'void', roomId: 'R', ...corner, width: 2, depth: 1.5 } as const;
  expect(setDown(store, cut)).toMatchObject({ kind: 'void', roomId: 'R', rotation });
});
it('grows the house with a room beside it, and gives that back with undo', () => {
  const store = blankStore();
  const { building } = store.getState().workspace;
  setDown(store, { ...room, x: 16.5, y: 13.5 });
  expect(store.getState().workspace.building?.footprint).toMatchObject({
    ...{ x: 2, y: 2, width: 19.5, depth: 15.5 },
  });
  store.dispatch(editUndone());
  expect(store.getState().workspace.building).toEqual(building);
});
it.each([
  ['tenths of a metre', 1.9, 2.7],
  ['tenths of a foot', 1.00584, 3.01752],
])('sets rooms down against setbacks in %s', (_, setback, side) => {
  const building = defaultBuilding();
  building.plot = { width: 10, depth: 10, north: 0, ...around(setback) };
  building.footprint = { x: 3, y: 3, width: 3, depth: 3, rotation: 0 };
  const store = storeWith({ version: 1, name: 'Edge', elements: [], building });
  for (const at of [setback, 10 - setback - side]) {
    const corner = { ...room, x: at, y: at, width: side, depth: side };
    expect(setDown(store, corner)).toMatchObject({ kind: 'room' });
  }
});
it('numbers rooms and elements of a house without a plot like the file does', () => {
  const store = createEditorStore();
  expect(setDown(store, { ...room, x: 12 })).toMatchObject({ id: 'R08', name: 'Room 1' });
  const chair = { kind: 'object', assetId: 'FUR-002', x: 14, y: 6, rotation: 0 } as const;
  const placed = setDown(store, chair);
  expect(placed).toMatchObject({ id: 'F02', roomId: 'R08' });
  expect(placed).not.toHaveProperty('levelId');
});
it('changes nothing when the project is read-only or has moved on', () => {
  const store = villaStore();
  const { revision, elements } = store.getState().workspace;
  store.dispatch(pieceSetDown({ revision: revision - 1, piece: room }));
  expect(store.getState().workspace.commandError).toContain('older revision');
  store.dispatch(workspacePolicyChanged({ limit: 50, readOnly: true }));
  store.dispatch(pieceSetDown({ revision, piece: room }));
  expect(store.getState().workspace.elements).toBe(elements);
});
