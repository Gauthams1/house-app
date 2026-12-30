import { expect, it } from 'vitest';
import type { Element } from '@house/editor-state';
import { branches } from './branches';
import { treeRows } from './rows';
import type { TreeRow } from './rows';
import { searchWords } from './search';
import { door, element, house, namingOf, room } from './tree.test-support';

function rows(query = '', turned: string[] = [], elements: Element[] = house): TreeRow[] {
  return treeRows(branches(elements), {
    naming: namingOf(elements),
    words: searchWords(query),
    turned: new Set(turned),
  });
}
const text = (list: TreeRow[]): string[] =>
  list.map((r) => `${'  '.repeat(r.depth - 1)}${r.name} | ${r.meta}`);

it('starts with closed rooms and groups, with area and number of elements', () => {
  expect(text(rows())).toEqual([
    'Kitchen | 12.0 m²',
    'Living room | 12.0 m²',
    'Structure | 1',
    'Overhead | 1',
    'Planting | 1',
    'Vehicles | 1',
    'Furniture | 1',
  ]);
});

it('names a door by where it leads and a window by its wall', () => {
  expect(text(rows('', ['K'])).slice(1, 4)).toEqual([
    '  Door to Living room | D1',
    '  Kitchen window | North',
    '  Up | ST',
  ]);
  expect(text(rows('', ['L']))).toContain('  Door to outside | D2');
});

it('says where an arriving stair starts and leaves out long IDs', () => {
  const stair = element('ST-GF', 'stair', {
    levelId: 'G',
    circulation: { from: 'G', to: 'L1', landing: 1 },
  });
  const long = element('window-GL-north-east', 'furniture', { name: 'Lamp', x: 1 });
  const list = rows('', ['H'], [room('H', 'Hall', 0), stair, long]);
  expect(text(list)).toEqual(['Hall | 12.0 m²', '  ST-GF | from Ground', '  Lamp | ']);
  expect(list[1]).toMatchObject({ element: 'ST-GF', floor: 'G' });
});

it('keeps the own name of a door whose room is gone', () => {
  const lost = { ...door('D7', 'K', 'gone'), name: 'Garden door' };
  expect(text(rows('', ['K'], [room('K', 'Kitchen', 0), lost]))).toContain(
    '  Garden door | D7',
  );
});

it('shows the rooms around the finds, opened', () => {
  expect(text(rows('door'))).toEqual([
    'Kitchen | 12.0 m²',
    '  Door to Living room | D1',
    'Living room | 12.0 m²',
    '  Door to outside | D2',
  ]);
  expect(rows('door').map((r) => r.hit)).toEqual([false, true, false, true]);
});

it('finds by ID, by kind and by several words in any order', () => {
  expect(rows('d2').at(-1)?.element).toBe('D2');
  expect(rows('roof').at(-1)?.element).toBe('A1');
  expect(rows('window kitchen').at(-1)?.element).toBe('W1');
  expect(rows('window living')).toEqual([]);
});

it('keeps a room that is a find itself closed, and opens it to everything', () => {
  const found = rows('living room', []);
  expect(found.find((r) => r.element === 'L')).toMatchObject({ open: false, hit: true });
  const opened = rows('living room', ['L']);
  expect(opened.filter((r) => r.parent === 'L')).toHaveLength(3);
});
