import { expect, it } from 'vitest';
import { elementRelationships } from './query';
import { component } from './fixtures.test-support';
it('distinguishes door connectivity from window hosting and void relationships', () => {
  const opening = {
    roomId: 'living',
    destinationId: 'kitchen',
    wall: 'north' as const,
    offset: 1,
    height: 2,
    hinge: 'left' as const,
    swing: 'in' as const,
  };
  const door = {
    ...component('door'),
    kind: 'door' as const,
    architecture: undefined,
    opening,
  };
  const links = elementRelationships([
    door,
    { ...door, id: 'window', kind: 'window' },
    { ...component('void'), kind: 'void', architecture: undefined, roomId: 'living' },
  ]);
  expect(links.filter((r) => r.kind === 'connects-space')).toEqual([
    { source: 'door', target: 'living', kind: 'connects-space' },
    { source: 'door', target: 'kitchen', kind: 'connects-space' },
  ]);
  expect(links).toContainEqual({
    source: 'void',
    target: 'living',
    kind: 'void-in-space',
  });
  expect(links).toContainEqual({
    source: 'window',
    target: 'living',
    kind: 'opening-on-room-edge',
    detail: 'north',
  });
});
