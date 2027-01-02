import { expect, it } from 'vitest';
import type { Element } from '@house/editor-state';
import { door, piece } from '../house.test-support';
import { floorFinishes, lookOf, withCurrent } from '../finishes/finish-look';
import { hasTop, impactText, possibleHosts } from '../relationships/command-preview';
import { countOfType, licenceOf, typeName } from './element-type';
import { relatedElements } from './related';
const room = piece('R1', 'room', { width: 6, depth: 4 });
const shelf = piece('F1', 'furniture', { x: 2, y: 2, height: 1 });
const frame: Pick<Element, 'attachment'> = {
  attachment: { hostId: 'F1', frame: 'top', local: { x: 0, y: 0, z: 0, rotation: 0 } },
};
const vase = piece('F2', 'furniture', { x: 2, y: 2, ...frame });
const front = door(
  { id: 'D1', roomId: 'R1', wall: 'north', offset: 1 },
  { destinationId: 'R2' },
);
const hall = piece('R2', 'room', { y: -3, width: 6, depth: 3 });
const all = [room, hall, shelf, vase, front];
const links = (e: Element): string[] =>
  relatedElements(e, all).map(({ element, note }) => `${element.id} ${note}`);

it('lists what belongs to an element, each once and in both directions', () => {
  expect(links(front)).toEqual(['R1 Room', 'R2 Leads to']);
  expect(links(vase)).toEqual(['F1 Attached to', 'R1 In']);
  expect(links(shelf)).toEqual(['R1 In', 'F2 Attached']);
  expect(links(room)).toEqual(['F1 Furniture', 'F2 Furniture']);
});

it('counts elements of the same type', () => {
  const wide = door({ id: 'D2', roomId: 'R1', wall: 'south', offset: 1, width: 1.2 });
  const twin = door({ id: 'D3', roomId: 'R2', wall: 'south', offset: 1 });
  expect(countOfType(front, [...all, wide, twin])).toBe(2);
  expect(countOfType(shelf, all)).toBe(2);
});

it('names types and licences in words', () => {
  const size = (s: { width: number; depth: number }): string =>
    `${String(s.width)} × ${String(s.depth)}`;
  expect(typeName(front, size)).toBe('Door 0.9 × 2.1');
  expect(typeName({ ...shelf, assetId: 'FUR-001-ALT' }, size)).toBe('Alternative sofa');
  expect(licenceOf({ ...shelf, assetId: 'FUR-001-ALT' })).toBe('CC0 1.0');
  expect(licenceOf({ ...shelf, assetId: 'CAR-camry-2026' })).toBe('CC BY 4.0');
  expect(licenceOf({ ...shelf, assetId: 'CAR-es350' })).toBe('CC BY 4.0');
  expect(licenceOf(shelf)).toBeUndefined();
});

it('offers hosts on the same floor that the element does not carry itself', () => {
  const upstairs = piece('F3', 'furniture', { levelId: 'L1' });
  const hosts = possibleHosts(shelf, [...all, upstairs]).map((e) => e.id);
  expect(hosts).toContain('R1');
  expect(hosts).not.toContain('F2');
  expect(hosts).not.toContain('F3');
  expect(hasTop(shelf)).toBe(true);
  expect(hasTop(vase)).toBe(false);
});

it('says how many elements change and names the first five', () => {
  expect(impactText([])).toBe('Nothing would change.');
  expect(impactText([shelf])).toBe('1 element changes: F1.');
  expect(impactText([...all, shelf, vase])).toBe(
    '7 elements change: R1, R2, F1, F2, D1 and 2 more.',
  );
});

it('keeps a finish that is not in the list, and gives every finish its own look', () => {
  expect(withCurrent(floorFinishes, 'timber')).toBe(floorFinishes);
  expect(withCurrent(floorFinishes, 'corten')[0]).toEqual(['corten', 'Corten']);
  expect(lookOf('Large cream marble tile').grain).toBe('tile');
  expect(lookOf('Unknown')).toEqual({ colour: '#cfccc4' });
  const names = floorFinishes.map(([, name]) => name);
  expect(new Set(names).size).toBe(names.length);
});
