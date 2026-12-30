import { expect, it } from 'vitest';
import { branches, groupOf } from './branches';
import { element, house, part } from './tree.test-support';

const contents = (): Record<string, string[]> =>
  Object.fromEntries(branches(house).map((b) => [b.name, b.items.map((e) => e.id)]));

it('lists doors, windows, stairs and furniture under the room that holds them', () => {
  expect(contents()).toMatchObject({
    Kitchen: ['D1', 'W1', 'ST'],
    'Living room': ['D2', 'S1', 'S2'],
  });
});

it('trusts the room an object is kept in over the place where it stands', () => {
  const chair = house.find((e) => e.id === 'S2');
  expect(chair).toMatchObject({ x: 1, roomId: 'L' });
  expect(contents()['Living room']).toContain('S2');
});

it('puts what belongs to no room into groups after the rooms', () => {
  expect(branches(house).map((b) => b.name)).toEqual([
    'Kitchen',
    'Living room',
    'Structure',
    'Overhead',
    'Planting',
    'Vehicles',
    'Furniture',
  ]);
});

it('finds a group for openings and stairs that lost their room', () => {
  expect(groupOf(element('D9', 'door'))).toBe('Structure');
  expect(groupOf(element('R9', 'ramp'))).toBe('Structure');
  expect(groupOf(part('P9', 'gate'))).toBe('Site');
  expect(groupOf(element('T1', 'furniture', { assetId: 'VEG-004' }))).toBe('Planting');
});

it('names no group on an empty floor', () => {
  expect(branches([])).toEqual([]);
});
