import { expect, it } from 'vitest';
import { building, piece, preferences } from '../house.test-support';
import { floorsBeside } from '../kinds/floors-beside';
import { elevationText, floorFacts, floorToFloor, sizeText } from './floor-facts';
const house = building();

it('signs the height of a floor', () => {
  expect([3.45, 0, -3.3].map((m) => elevationText(m, preferences()))).toEqual([
    '+3.45 m',
    '0.00 m',
    '−3.30 m',
  ]);
});

it('measures to the next floor up, and the top floor by its own height', () => {
  const heights = house.levels.map((level) => floorToFloor(level, house.levels));
  expect(heights).toEqual([2.8, 3.45, 3.3]);
});

it('counts what is on a floor', () => {
  const elements = [
    piece('R1', 'room', { width: 4, depth: 5 }),
    piece('R2', 'room', { width: 2, depth: 1.5 }),
    piece('D1', 'door'),
  ];
  const facts = Object.fromEntries(
    floorFacts({ building: house, floor: 'G' }, elements, preferences()),
  );
  expect(facts).toMatchObject({
    Rooms: '2',
    'Area of rooms': '23.0 m²',
    Doors: '1',
    Windows: '0',
    'All elements': '3',
    Plot: '20.00 × 30.00 m',
  });
});

it('leaves out plot and heights when the project has no building', () => {
  const names = floorFacts({ floor: 'G' }, [], preferences()).map(([name]) => name);
  expect(names).toEqual(['Rooms', 'Area of rooms', 'Doors', 'Windows', 'All elements']);
});

it('writes a size with its unit once', () => {
  expect(
    sizeText({ width: 0.9, depth: 2.1 }, preferences({ units: 'mm', precision: '0' })),
  ).toBe('900 × 2100 mm');
});

it('offers only the floors next to another one for a stair', () => {
  const beside = (id: string): string[] => floorsBeside(house, id).map((l) => l.id);
  expect(beside('G')).toEqual(['B1', 'L1']);
  expect(beside('B1')).toEqual(['G']);
  expect(beside('gone')).toEqual([]);
});
