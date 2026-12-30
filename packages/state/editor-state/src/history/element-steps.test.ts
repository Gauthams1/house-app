import { expect, it } from 'vitest';
import type { Element } from '../workspace-data';
import { elementsStep } from './element-steps';
const element = (id: string, values: Partial<Element> = {}): Element => ({
  id,
  name: `Name of ${id}`,
  kind: 'furniture',
  x: 1,
  y: 1,
  width: 2,
  depth: 1,
  rotation: 0,
  material: 'oak',
  ...values,
});
const room = (id: string, values: Partial<Element> = {}): Element =>
  element(id, { kind: 'room', name: `Room ${id}`, ...values });
const door = (id: string, roomId: string, values: Partial<Element> = {}): Element =>
  element(id, {
    kind: 'door',
    opening: {
      roomId,
      wall: 'north',
      offset: 1,
      height: 2.1,
      hinge: 'left',
      swing: 'in',
    },
    ...values,
  });
const nameOf = (id: string): string => `Room ${id}`;
const step = (before: Element[], after: Element[]): string =>
  elementsStep(before, after, nameOf);
it('names a room, not the doors that come and go with it', () => {
  const house = [room('R1')];
  const more = [...house, room('R2'), door('D2', 'R2')];
  expect(step(house, more)).toBe('Room R2 added');
  expect(step(more, house)).toBe('Room R2 deleted');
});
it('names a room, not what is moved with it', () => {
  const bed = element('F1', { roomId: 'R1' });
  const lamp = element('F2', {
    attachment: { hostId: 'F1', frame: 'top', local: { x: 0, y: 0, z: 0, rotation: 0 } },
  });
  const before = [room('R1'), door('D1', 'R1'), bed, lamp];
  const after = before.map((e) => ({ ...e, x: e.x + 1, y: e.y + 1 }));
  expect(step(before, after)).toBe('Room R1 moved');
});
it('counts what was done to several at once', () => {
  const rooms = [room('R1'), room('R2')];
  const plants = ['P1', 'P2', 'P3'].map((id) => element(id, { assetId: 'builtin-tree' }));
  expect(step([], rooms)).toBe('2 rooms added');
  expect(step(rooms, [...rooms, room('R3'), element('F1')])).toBe('2 elements added');
  expect(step(plants, [])).toMatch(/^3 .+ deleted$/);
  expect(
    step(
      rooms,
      rooms.map((r) => ({ ...r, x: 4 })),
    ),
  ).toBe('2 rooms moved');
  expect(
    step(
      rooms,
      rooms.map((r) => ({ ...r, material: 'stone' })),
    ),
  ).toBe('2 rooms changed');
});
it('says where a door went', () => {
  expect(step([door('D1', 'R1')], [door('D1', 'R2', { x: 3 })])).toBe(
    'D1 moved to Room R2',
  );
});
it('uses the name when the id says nothing, and nothing when nothing changed', () => {
  const long = element('7f3c2a10-aa', { name: 'Oak table' });
  expect(step([long], [{ ...long, width: 3 }])).toBe('Oak table width 2.00 → 3.00');
  expect(step([long], [{ ...long }])).toBe('');
});
