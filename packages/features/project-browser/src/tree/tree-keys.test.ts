import { expect, it } from 'vitest';
import type { TreeRow } from './rows';
import { treeKey } from './tree-keys';
import type { TreeMove, Typed } from './tree-keys';

const row = (rowKey: string, name: string, more: Partial<TreeRow> = {}): TreeRow => ({
  rowKey,
  depth: 1,
  name,
  meta: '',
  hit: false,
  position: 1,
  size: 1,
  ...more,
});
const kitchen = row('K', 'Kitchen', { open: true, element: 'K' });
const door = row('K/D4', 'Door to Dining', {
  depth: 2,
  meta: 'D4',
  parent: 'K',
  element: 'D4',
});
const dining = row('N', 'Dining', { open: false, element: 'N' });
const site = row('#Site', 'Site', { open: false });
const rows = [kitchen, door, dining, site];
const fresh: Typed = { text: '', at: -Infinity };
const move = (key: string, current: string): TreeMove | undefined =>
  treeKey(rows, { key, current, now: 0 }, fresh)?.move;

it('goes up, down, to the start and to the end, and stops there', () => {
  expect(move('ArrowDown', 'K')).toEqual({ focus: 'K/D4' });
  expect(move('ArrowUp', 'N')).toEqual({ focus: 'K/D4' });
  expect(move('Home', 'N')).toEqual({ focus: 'K' });
  expect(move('End', 'K')).toEqual({ focus: '#Site' });
  expect(move('ArrowDown', '#Site')).toEqual({});
  expect(move('ArrowUp', 'K')).toEqual({});
});

it('opens and closes with the left and right arrows, then moves in or out', () => {
  expect(move('ArrowRight', 'N')).toEqual({ turn: 'N' });
  expect(move('ArrowRight', 'K')).toEqual({ focus: 'K/D4' });
  expect(move('ArrowRight', 'K/D4')).toEqual({});
  expect(move('ArrowLeft', 'K/D4')).toEqual({ focus: 'K' });
  expect(move('ArrowLeft', 'K')).toEqual({ turn: 'K' });
  expect(move('ArrowLeft', 'N')).toEqual({});
});

it('selects an element with Enter or Space and turns a group', () => {
  expect(move('Enter', 'K/D4')).toEqual({ choose: door });
  expect(move(' ', 'K')).toEqual({ choose: kitchen });
  expect(move('Enter', '#Site')).toEqual({ turn: '#Site' });
});

it('leaves keys alone that the tree does not use', () => {
  expect(move('Tab', 'K')).toBeUndefined();
  expect(move('Escape', 'K')).toBeUndefined();
});

function type(letters: string, current: string, step = 100): (string | undefined)[] {
  let typed = fresh;
  let at = current;
  return Array.from(letters, (key, i) => {
    const result = treeKey(rows, { key, current: at, now: i * step }, typed);
    typed = result?.typed ?? typed;
    at = result?.move.focus ?? at;
    return result?.move.focus;
  });
}

it('goes to the next row that starts with a letter, round the end', () => {
  expect(type('d', 'K')).toEqual(['K/D4']);
  expect(type('d', 'K/D4')).toEqual(['N']);
  expect(type('d', 'N')).toEqual(['K/D4']);
  expect(type('x', 'K')).toEqual([undefined]);
});

it('takes quick letters as one word, also an ID and a name with a space', () => {
  expect(type('di', 'K')).toEqual(['K/D4', 'N']);
  expect(type('d4', 'K').at(-1)).toBe('K/D4');
  expect(type('door to', 'K').at(-1)).toBe('K/D4');
  expect(type('dd', 'K', 1000)).toEqual(['K/D4', 'N']);
});
