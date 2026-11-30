import { expect, it } from 'vitest';
import type { ModelElement } from './element-schema';
import { hasOutsideRoute } from './access-graph';
const room: ModelElement = {
  id: 'R1',
  name: 'First',
  kind: 'room',
  x: 0,
  y: 0,
  width: 4,
  depth: 4,
  rotation: 0,
  material: 'stone',
};
const next: ModelElement = { ...room, id: 'R2', name: 'Second', y: -4 };
const shared: ModelElement = {
  id: 'D1',
  name: 'Door',
  kind: 'door',
  x: 1,
  y: 0,
  width: 0.9,
  depth: 0.1,
  rotation: 0,
  material: 'stone',
  opening: {
    roomId: 'R1',
    destinationId: 'R2',
    wall: 'north',
    offset: 1,
    height: 2.1,
    hinge: 'left',
    swing: 'in',
  },
};
const outside: ModelElement = {
  ...shared,
  id: 'D2',
  opening: {
    roomId: 'R2',
    wall: 'west',
    offset: 1,
    height: 2.1,
    hinge: 'left',
    swing: 'in',
  },
};
it('finds an indirect doorway route to outside', (): void => {
  expect(hasOutsideRoute('R1', [room, next, shared, outside])).toBe(true);
});
it('does not traverse an adjacency that was broken by a room move', (): void => {
  expect(hasOutsideRoute('R1', [room, { ...next, y: -5 }, shared, outside])).toBe(false);
});
it('terminates on enclosed cyclic room graphs without an exterior opening', (): void => {
  expect(hasOutsideRoute('R1', [room, next, shared])).toBe(false);
});
