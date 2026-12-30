import { expect, it } from 'vitest';
import type { ModelElement } from './element-schema';
import { elementLabel } from './element-label';
const base = { y: 0, width: 4, depth: 4, rotation: 0, material: 'stone' };

it('names a door by where it leads', () => {
  const opening = {
    roomId: 'R1',
    wall: 'east' as const,
    offset: 0,
    height: 2,
    hinge: 'left' as const,
    swing: 'in' as const,
  };
  const door: ModelElement = {
    ...base,
    id: 'D1',
    name: 'Oak',
    kind: 'door',
    x: 0,
    opening,
  };
  const nameOf = (id: string): string | undefined => (id === 'R2' ? 'Bath' : undefined);
  const to = (destinationId?: string): string =>
    elementLabel({ ...door, opening: { ...opening, destinationId } }, nameOf);
  expect([to('R2'), to(), to('gone')]).toEqual([
    'Door to Bath',
    'Door to outside',
    'Oak',
  ]);
  const kitchen: ModelElement = {
    ...base,
    id: 'R1',
    name: 'Kitchen',
    kind: 'room',
    x: 0,
  };
  expect(elementLabel(kitchen, nameOf)).toBe('Kitchen');
});
