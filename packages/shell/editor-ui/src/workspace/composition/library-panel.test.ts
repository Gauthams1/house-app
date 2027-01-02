import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { afterEach, expect, it } from 'vitest';
import {
  LibraryPanel,
  libraryItems,
  nextItem,
  pictureSize,
  searchLibrary,
} from '@house/asset-library';
import type { LibraryItem } from '@house/asset-library';
import { pickUp, putAway } from '@house/editor-react';
import {
  createEditorStore,
  preferencesChanged,
  workspacePolicyChanged,
} from '@house/editor-state';
import type { AssetRecord } from '@house/editor-state';
import { ItemSymbol } from '@house/plan-view';

const draw = (asset: AssetRecord): ReactElement => createElement(ItemSymbol, { asset });
function render(favorites: string[] = [], readOnly = false): string {
  const store = createEditorStore();
  store.dispatch(preferencesChanged({ ...store.getState().preferences, favorites }));
  store.dispatch(workspacePolicyChanged({ readOnly, limit: 50 }));
  const panel = createElement(LibraryPanel, { selected: undefined, draw });
  return renderToStaticMarkup(createElement(Provider, { store, children: panel }));
}
const namesIn = (html: string): string[] =>
  [...html.matchAll(/class="library-name">([^<]+)/g)].map(([, name = '']) => name);
const item = (id: string): LibraryItem => {
  const found = libraryItems.find((one) => one.id === id);
  if (!found) throw new Error(`No item ${id}`);
  return found;
};
const all = { typed: '', category: '', offline: false };

afterEach(putAway);

it('finds every word in any order, and says how many are in other categories', () => {
  const { items } = searchLibrary({ ...all, typed: ' SOFA  modular ' });
  expect(items.map((one) => one.id)).toEqual(['FUR-001']);
  const stone = searchLibrary({ ...all, typed: 'stone', category: 'Furniture' });
  expect(stone.items).toHaveLength(2);
  expect(stone.elsewhere).toBe(
    searchLibrary({ ...all, typed: 'stone' }).items.length - 2,
  );
  expect(searchLibrary({ ...all, typed: 'zzz' })).toEqual({ items: [], elsewhere: 0 });
});

it('leaves out only what needs a connection', () => {
  const offline = searchLibrary({ ...all, offline: true }).items;
  expect(offline).toContain(item('FUR-001'));
  expect(offline).not.toContain(item('ENV-002'));
  expect(offline.length).toBeLessThan(libraryItems.length);
});

it('walks three columns with the arrow keys and stops at the ends', () => {
  expect(nextItem('ArrowDown', 1, 8)).toBe(4);
  expect(nextItem('ArrowUp', 1, 8)).toBeUndefined();
  expect(nextItem('ArrowDown', 6, 8)).toBeUndefined();
  expect(nextItem('ArrowRight', 7, 8)).toBeUndefined();
  expect(nextItem('End', 0, 8)).toBe(7);
  expect(nextItem('Home', 5, 8)).toBe(0);
  expect(nextItem('Enter', 5, 8)).toBeUndefined();
});

it('draws a category at one scale, and nothing too small to see', () => {
  const scale = (id: string): number =>
    pictureSize(item(id)) / Math.max(item(id).asset.width, item(id).asset.depth);
  expect(scale('FUR-002')).toBeCloseTo(scale('FUR-003'));
  for (const one of libraryItems.filter(({ placeable }) => placeable)) {
    expect(pictureSize(one)).toBeGreaterThanOrEqual(18);
    expect(pictureSize(one)).toBeLessThanOrEqual(62);
  }
});

it('opens on furniture, each with its own drawing and size', () => {
  const html = render();
  expect(html).toContain('21 of 128 items');
  expect(html.match(/item-symbol/g)).toHaveLength(21);
  expect(html).toContain('3.12 × 1.76');
  expect(html).toContain('Choose an item to place it on the drawing.');
  expect(html.match(/<button[^>]*tabindex="0"[^>]*role="option"/g)).toHaveLength(1);
});

it('puts favourites first and marks them', () => {
  const html = render(['FUR-001']);
  expect(namesIn(html)[0]).toBe('Main modular sofa');
  expect(html.match(/>Favourite</g)).toHaveLength(1);
});

it('shows the item in hand wherever it was picked up, with a way to put it back', () => {
  const { width, depth } = item('VEG-001').asset;
  pickUp({ tool: 'asset', item: 'VEG-001', width, depth });
  const html = render();
  expect(html).toContain('17 of 128 items');
  expect(html).toContain('aria-label="Chosen item"');
  expect(html).toContain('aria-label="Cancel"');
  expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
});

it('says why nothing can be placed in view only', () => {
  expect(render([], true)).toContain('View only. Reviewers can’t change the model.');
});
