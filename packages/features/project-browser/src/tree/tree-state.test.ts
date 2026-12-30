import { expect, it } from 'vitest';
import { closedTree, treeReducer } from './tree-state';
import type { TreeAction, TreeState } from './tree-state';

const after = (...actions: TreeAction[]): TreeState =>
  actions.reduce(treeReducer, closedTree);
const turn = (key: string): TreeAction => ({ type: 'turn', key });
const find = (query: string): TreeAction => ({ type: 'find', query });

it('opens and closes a row', () => {
  expect([...after(turn('K')).open]).toEqual(['K']);
  expect([...after(turn('K'), turn('K')).open]).toEqual([]);
});

it('keeps the opened rooms apart from what is turned during a search', () => {
  const searched = after(turn('K'), find('door'), turn('L'));
  expect([...searched.open]).toEqual(['K']);
  expect([...searched.flipped]).toEqual(['L']);
  expect([...treeReducer(searched, find('')).flipped]).toEqual([]);
});

it('opens the room of a newly selected element and leaves the others open', () => {
  const state = after(turn('K'), { type: 'reveal', shown: 'G:S1', key: 'L' });
  expect([...state.open]).toEqual(['K', 'L']);
  expect(state.shown).toBe('G:S1');
  const nothing = treeReducer(state, { type: 'reveal', shown: 'G:', key: undefined });
  expect(nothing.open).toBe(state.open);
});

it('lists the other floors until the search is emptied', () => {
  const wide = after(find('sofa'), { type: 'widen' });
  expect(treeReducer(wide, find('sofas')).wide).toBe(true);
  expect(treeReducer(wide, find(' ')).wide).toBe(false);
});
