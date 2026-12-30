import { expect, it } from 'vitest';
import { defaultPreferences, referenceVilla } from '@house/project-model';
import type { Element, Preferences } from '@house/editor-state';
import { wallRuns } from '../geometry/wall-runs';
import { applyFigure } from './apply-figure';
import type { Outcome } from './apply-figure';
import { elementFigures } from './element-figures';
import type { Figure, FigureKey, Floor } from './element-figures';
import { measureText, parseMeasure } from './measure';
const file = referenceVilla('Villa');
const floorOf = (all: Element[]): Floor => {
  const elements = all.filter((e) => (e.levelId ?? 'G') === 'G');
  return { elements, runs: wallRuns(elements), building: file.building };
};
const get = (id: string, all: Element[] = file.elements): Element => {
  const e = all.find((o) => o.id === id);
  if (!e) throw new Error(`No element ${id}`);
  return e;
};
const figuresOf = (id: string, all: Element[] = file.elements): Figure[] =>
  elementFigures(get(id, all), floorOf(all)).flatMap((s) => s.figures);
const values = (id: string): Record<string, string> =>
  Object.fromEntries(figuresOf(id).map((f) => [f.key, f.value.toFixed(2)]));
const type = (
  id: string,
  key: FigureKey,
  value: number,
  preferences: Preferences = defaultPreferences,
): Outcome =>
  applyFigure(get(id), key, value, {
    all: file.elements,
    floor: floorOf(file.elements),
    preferences,
  });
const opening = (id: string): NonNullable<Element['opening']> => {
  const found = get(id).opening;
  if (!found) throw new Error(`${id} is not in a wall`);
  return found;
};

it('measures a door along its wall: before it, its width, and what is left', () => {
  expect(values('D4')).toEqual({ offset: '0.15', width: '0.90', remaining: '3.75' });
  expect(values('window-G2-west')).toEqual({
    offset: '0.30',
    width: '4.20',
    remaining: '0.30',
  });
});
it('measures rooms, stairs, ramps and building parts by their two sides', () => {
  expect(values('G2')).toEqual({ width: '4.40', depth: '4.80' });
  expect(values('A2')).toEqual({ width: '17.20', depth: '3.40' });
  expect(values('S20')).toEqual({ width: '1.50', depth: '1.50' });
  expect(figuresOf('ST-GF').map((f) => [f.name, f.value])).toEqual([
    ['Run', 4.3],
    ['Width', 1.25],
  ]);
});
it('measures the free floor on every side of a bed, the shortest first, then its size', () => {
  expect(figuresOf('I5').map((f) => f.key)).toEqual([
    'right',
    'left',
    'back',
    'front',
    'width',
    'depth',
  ]);
  expect(values('I5')).toMatchObject({ left: '1.22', right: '1.22', back: '1.27' });
});
it('measures from object to object where one stands nearer than the wall', () => {
  const { right, front, back } = values('I25');
  // The toilet, the wash basin, and the wall behind the shower.
  expect({ right, front, back }).toEqual({ right: '0.10', front: '0.38', back: '0.17' });
});
it('names a side by the way it looks on the sheet, however the object is turned', () => {
  const turned = file.elements.map((e) => (e.id === 'I5' ? { ...e, rotation: 90 } : e));
  const back = figuresOf('I5', turned).find((f) => f.key === 'back');
  expect(back?.name).toBe('Clear distance east');
});
it('does not offer to type a size that the walls decide', () => {
  const bound = file.elements.map((e) =>
    e.id === 'G2'
      ? { ...e, wallBindings: { north: 'A', east: 'B', south: 'C', west: 'D' } }
      : e,
  );
  expect(figuresOf('G2', bound).every((f) => f.fixed)).toBe(true);
});
it('makes a door wider and leaves its first edge where it is', () => {
  expect(type('D4', 'width', 1.1).next).toMatchObject({
    width: 1.1,
    opening: { offset: 0.15 },
  });
});
it('moves a door along the wall for either distance to its ends', () => {
  expect(type('D4', 'offset', 1).next?.opening?.offset).toBe(1);
  expect(type('D4', 'remaining', 3).next?.opening?.offset).toBeCloseTo(0.9);
});
it('says what a wall has room for, in the unit of the drawing', () => {
  expect(type('D4', 'width', 9).reason).toBe('This wall has room for 0.40 to 4.65 m.');
  expect(type('D4', 'offset', 9).reason).toBe('On this wall it can be 0.00 to 3.90 m.');
  const millimetres = { ...defaultPreferences, units: 'mm' as const };
  expect(type('D4', 'width', 9, millimetres).reason).toBe(
    'This wall has room for 400 to 4650 mm.',
  );
});
it('keeps a door clear of the next one on the same wall', () => {
  const other = { ...get('D4'), id: 'D4b', opening: { ...opening('D4'), offset: 2 } };
  const all = [...file.elements, other];
  const house = { all, floor: floorOf(all), preferences: defaultPreferences };
  expect(applyFigure(get('D4'), 'width', 3, house).reason).toBe(
    'This wall has room for 0.40 to 1.85 m.',
  );
  expect(applyFigure(get('D4'), 'offset', 1.5, house).reason).toBe(
    'Another door or window is in the way.',
  );
});
it('keeps the north-west corner of a room when its size changes', () => {
  const { next } = type('G2', 'width', 4.5);
  expect(next).toMatchObject({ x: get('G2').x, y: get('G2').y, width: 4.5 });
  // Its windows and doors have to fit into the shorter walls.
  expect(type('G2', 'width', 4).reason).toBe(
    'Inside the house it can be 4.10 to 16.00 m.',
  );
});
it('moves a bed until the typed distance is free', () => {
  const { next } = type('I5', 'left', 0.5);
  const moved = file.elements.map((e) => (e.id === 'I5' && next ? next : e));
  expect(figuresOf('I5', moved).find((f) => f.key === 'left')?.value).toBeCloseTo(0.5);
  expect(type('I5', 'left', 4).reason).toBe('Here it can be 0.00 to 2.44 m.');
});
it('keeps the side of a bed that stands against a wall when its size changes', () => {
  const against = type('I5', 'back', 0).next;
  const all = file.elements.map((e) => (e.id === 'I5' && against ? against : e));
  const house = { all, floor: floorOf(all), preferences: defaultPreferences };
  const { next } = applyFigure(get('I5', all), 'depth', 1.9, house);
  expect((next?.y ?? 0) - 0.95).toBeCloseTo((against?.y ?? 0) - 1.05);
});
it('reads metres, centimetres, millimetres and feet, with a point or a comma', () => {
  const read = ['0.9', '0,9', ' .9 ', '90 cm', '900mm', '0.9 m', '-0.9', '2.953 ft'].map(
    (text) => parseMeasure(text, 'm')?.toFixed(2),
  );
  expect(read).toEqual(['0.90', '0.90', '0.90', '0.90', '0.90', '0.90', '-0.90', '0.90']);
  expect(parseMeasure('900', 'mm')).toBe(0.9);
  expect(['', 'wide', '1.2.3', '9 km', '--1'].map((t) => parseMeasure(t, 'm'))).toEqual(
    Array(5).fill(undefined),
  );
});
it('writes a measure in the preferred unit, millimetres without decimals', () => {
  expect(measureText(0.9, { units: 'm', precision: '2' })).toBe('0.90');
  expect(measureText(0.9, { units: 'mm', precision: '2' })).toBe('900');
  expect(measureText(-0.0001, { units: 'm', precision: '2' })).toBe('0.00');
});
