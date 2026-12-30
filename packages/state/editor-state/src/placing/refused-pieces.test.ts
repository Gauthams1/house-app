import { expect, it } from 'vitest';
import { applyBuildingCommand, defaultBuilding } from '@house/project-model';
import { createEditorStore, noPlaceReason, previewPiece } from '../index';
import type { EditorStore } from '../index';
import type { Piece } from './piece';
import { blankStore, setDown, storeWith, villaStore } from './placing.test-support';
const room = { kind: 'room', x: 4, y: 4, width: 5, depth: 4, material: 'stone' } as const;
const door = {
  kind: 'door',
  roomId: 'G2',
  wall: 'east',
  offset: 0.5,
  width: 0.9,
} as const;
const slab = { kind: 'part', type: 'slab', width: 4, depth: 4, rotation: 0 } as const;
const stair = {
  kind: 'stair',
  x: 9,
  y: 16,
  width: 1.25,
  depth: 4.3,
  rotation: 0,
} as const;
const cut = {
  kind: 'void',
  roomId: 'G2',
  x: 4,
  y: 11.5,
  width: 1.5,
  depth: 1.5,
} as const;
const outside = 'This is outside the plot. Move it inside.';
const refusals: [string, () => EditorStore, Piece, string][] = [
  ['a door on a door', villaStore, door, 'A door is already here. Move along the wall.'],
  [
    'a door on a window',
    villaStore,
    { ...door, wall: 'north', offset: 1 },
    'A window is already here. Move along the wall.',
  ],
  [
    'a door in the same wall seen from the next room',
    villaStore,
    { ...door, roomId: 'GL', wall: 'west', offset: 0.5 },
    'A door is already here. Move along the wall.',
  ],
  [
    'a door in a wall that is too short',
    villaStore,
    { ...door, roomId: 'GE', wall: 'south', offset: 0, width: 3 },
    'No wall here is long enough for a door.',
  ],
  ['a room off the plot', villaStore, { ...room, x: 26 }, outside],
  ['a slab off the plot', villaStore, { ...slab, x: -1, y: 3 }, outside],
  [
    'a sofa across the boundary',
    villaStore,
    { kind: 'object', assetId: 'FUR-001', x: 1, y: 3, rotation: 0 },
    outside,
  ],
  [
    'a room across the setback',
    blankStore,
    { ...room, x: 1 },
    'The house must stay inside the setbacks. Move it inside.',
  ],
  [
    'a narrow room',
    blankStore,
    { ...room, width: 0.9 },
    'A room needs at least 1.00 m each way.',
  ],
  [
    'a huge room',
    villaStore,
    { ...room, width: 21 },
    'A room can be at most 20.00 m each way.',
  ],
  [
    'a stair in a house with one floor',
    blankStore,
    { ...stair, to: 'L1' },
    'Add another floor first, so it can lead somewhere.',
  ],
  [
    'a stair past a floor',
    (): EditorStore => villaStore('B1'),
    { ...stair, to: 'L1' },
    'It can only lead to the next floor up or down.',
  ],
  [
    'a slab without a plot',
    createEditorStore,
    { ...slab, x: 3, y: 3 },
    'Set up the plot and floors first.',
  ],
  [
    'a void outside its room',
    villaStore,
    { ...cut, x: 2.5 },
    'The void must lie inside the room. Move it inside.',
  ],
];
for (const [name, create, piece, reason] of refusals)
  it(`refuses ${name} and says why`, () => {
    const store = create();
    const before = store.getState().workspace;
    expect(setDown(store, piece)).toBe(reason);
    expect(store.getState().workspace).toEqual({ ...before, commandError: reason });
    expect(previewPiece(before, piece).problem).toBe(reason);
  });
it('allows one void in a room', () => {
  const store = villaStore();
  expect(setDown(store, cut)).toMatchObject({ kind: 'void' });
  expect(setDown(store, { ...cut, x: 5.6 })).toBe('Bedroom 2 already has a floor void.');
});
it('lets rooms with walls of their own touch but not overlap, and shares the wall', () => {
  const file = { version: 1 as const, name: 'Walls', building: defaultBuilding() };
  const single = storeWith({ ...file, elements: [] });
  setDown(single, room);
  const { elements, building } = single.getState().workspace;
  const store = storeWith(
    applyBuildingCommand({ ...file, elements, building }, { type: 'topology-migrate' }),
  );
  expect(setDown(store, { ...room, x: 8 })).toBe(
    'Rooms cannot overlap here. Move it beside the other one.',
  );
  expect(setDown(store, { ...room, x: 9 })).toMatchObject({
    wallBindings: {
      west: elements[0] && store.getState().workspace.elements[0]?.wallBindings?.east,
    },
  });
  const wall = { kind: 'part', type: 'wall', x: 4, y: 4, width: 3, depth: 0.2 } as const;
  expect(setDown(store, { ...wall, rotation: 0 })).toBe(
    'A wall is already here. Move it along.',
  );
  expect(setDown(store, { ...wall, rotation: 0, y: 9 })).toMatchObject({ name: 'Wall' });
});
it('says when no wall is long enough before there is a place to show', () => {
  expect(noPlaceReason('window')).toBe('No wall here is long enough for a window.');
});
