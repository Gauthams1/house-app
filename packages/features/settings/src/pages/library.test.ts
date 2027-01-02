import { expect, it } from 'vitest';
import {
  findItems,
  libraryItems,
  licenceCounts,
  licenceCredits,
  searchLibrary,
} from '@house/asset-library';
import { assetCatalog, createEditorStore } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { itemUses, scheduleRows } from './element-text';
const { elements } = createEditorStore().getState().workspace;
const everything = { text: '', category: '', offline: false };
it('says who made each item, and under which licence, without file names', () => {
  const makers = new Set(libraryItems.map((item) => item.source));
  expect([...makers].sort()).toEqual([
    'JeanWallace10 via Sketchfab',
    'Made by Home',
    'Poly Haven',
    'ambientCG',
    'ambientCG via Mixos',
    'sultan via Sketchfab',
    'tonielpro520 via Sketchfab',
  ]);
  const counted = licenceCounts.reduce((sum, [, items]) => sum + items, 0);
  expect(counted).toBe(assetCatalog.length);
  expect(licenceCounts.map(([licence]) => licence)).toEqual([
    'Made by Home',
    'CC0 1.0',
    'CC BY 4.0',
  ]);
});
it('counts what works offline as the Library does', () => {
  const offline = findItems({ ...everything, offline: true });
  const inLibrary = searchLibrary({ typed: '', category: '', offline: true }).items;
  expect(offline).toEqual(inLibrary);
  expect(offline.some((item) => !item.file)).toBe(true);
});
it('keeps the note on brand marks with the vehicles it is about', () => {
  const noted = libraryItems.filter((item) => item.licenceNote);
  expect(new Set(noted.map((item) => item.category))).toEqual(new Set(['Vehicles']));
  expect(noted).toHaveLength(3);
});
it('names the maker of everything whose licence asks for it', () => {
  const owed = libraryItems.filter((item) => item.licence.startsWith('CC BY'));
  expect(owed.map((item) => item.id)).toEqual(['CAR-glc', 'CAR-es350', 'CAR-camry-2026']);
  expect(owed[2]?.licenceNote).toMatch(/“toyota camry v80” by sultan.*CC BY 4\.0.*marks/);
  expect(owed[1]?.licenceNote).toMatch(/V8 2022” by JeanWallace10.*CC BY 4\.0.*marks/);
  expect(licenceCredits).toEqual(owed.map((item) => item.asset.credit));
});
it('finds by name, category and code, inside the chosen filters', () => {
  expect(findItems(everything)).toHaveLength(assetCatalog.length);
  expect(findItems({ ...everything, text: '  island TREE ' })[0]?.name).toBe(
    'Island tree',
  );
  expect(findItems({ ...everything, text: 'mat-005' })[0]?.name).toBe('Timber flooring');
  const favourites = findItems({ ...everything, favourites: ['MAT-005', 'GEO-001'] });
  expect(favourites.map((item) => item.id)).toEqual(['MAT-005', 'GEO-001']);
  expect(findItems({ ...everything, favourites: ['GEO-001'], offline: true })).toEqual(
    [],
  );
});
const [room] = elements;
const chair = (id: string, levelId: string): Element =>
  ({ ...room, id, levelId, name: `Chair ${id}`, assetId: 'FUR-002-1' }) as Element;
const levels = [
  { id: 'G', name: 'Ground', elevation: 0 },
  { id: 'L1', name: 'First', elevation: 3 },
];
const building = { levels } as Parameters<typeof itemUses>[2];
it('names the first uses of an item with their floor and counts the rest', () => {
  const chairs = ['1', '2', '3', '4', '5'].map((id) => chair(id, 'L1'));
  expect(itemUses('FUR-002-1', chairs.slice(0, 1), building)).toBe('Chair 1, First');
  expect(itemUses('FUR-002-1', chairs, building)).toMatch(/Chair 3, First · 2 more$/);
  expect(itemUses('FUR-002-1', elements, building)).toBe('Not used');
});
it('writes schedule rows in words and metres', () => {
  const [row] = scheduleRows([chair('7', 'L1')], building);
  expect(row?.cells).toEqual(['First', 'Chair 7', 'Room', '5.00', '4.00']);
});
