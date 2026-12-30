import { expect, it } from 'vitest';
import { kindName } from './element-names';
import type { ModelElement } from './element-schema';
import { referenceVilla } from './reference-villa';
import { elementCentre, roomOf } from './room-contents';

const villa = referenceVilla('Villa').elements;
const ground = villa.filter((e) => e.levelId === 'G');
const rooms = ground.filter((e) => e.kind === 'room');
function get(id: string): ModelElement {
  const found = villa.find((e) => e.id === id);
  if (!found) throw new Error(`Missing ${id}`);
  return found;
}

it('asks the hosting data first, then the place on the plan', () => {
  expect(roomOf(get('D4'), rooms)?.id).toBe('G2');
  expect(roomOf(get('window-GK-west'), rooms)?.id).toBe('GK');
  expect(roomOf(get('ST-GF'), rooms)?.id).toBe('GC');
  expect(roomOf({ ...get('I5'), roomId: undefined }, rooms)?.id).toBe('G2');
  expect(roomOf({ ...get('I5'), roomId: 'GK' }, rooms)?.id).toBe('GK');
});

it('falls back to the other side of a door whose room is gone', () => {
  const left = rooms.filter((r) => r.id !== 'G2');
  expect(roomOf(get('D4'), left)?.id).toBe('GL');
});

it('leaves building parts, ramps in the garden and rooms without a room', () => {
  expect(roomOf(get('A40'), rooms)).toBeUndefined();
  expect(roomOf(get('RAMP'), rooms)).toBeUndefined();
  expect(roomOf(get('G2'), rooms)).toBeUndefined();
});

it('finds the middle of turned elements', () => {
  const stair = { ...get('ST-GF'), x: 10, y: 10, width: 1, depth: 4, rotation: 90 };
  const middle = elementCentre(stair);
  expect(middle.x).toBeCloseTo(8);
  expect(middle.y).toBeCloseTo(10.5);
});

it('names plants and vehicles apart from furniture', () => {
  expect(kindName(get('S20'))).toBe('Planting');
  expect(kindName({ ...get('I5'), assetId: 'VEG-004' })).toBe('Planting');
  expect(kindName(get('I17'))).toBe('Vehicle');
  expect(kindName(get('I5'))).toBe('Furniture');
  expect(kindName(get('A2'))).toBe('Element');
});
