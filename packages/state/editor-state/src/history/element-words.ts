import { assetCatalog, shortAssetName } from '@house/project-model';
import type { Element } from '../workspace-data';
/** Finds the name of an element or a floor by its id. */
export type NameOf = (id: string) => string;
/** A short id is what the drawing shows: D4. A long one says nothing, so the name does. */
export const who = ({ id, name }: Element): string => (id.length < 8 ? id : name);
export const metres = (n: number): string => n.toFixed(2).replace('-', '−');
export const degrees = (n: number): string => `${String(n).replace('-', '−')}°`;
type Value = string | number | undefined;
type Show = (value: Value, nameOf: NameOf) => string;
export interface ElementField {
  word: string | ((element: Element) => string);
  read: (element: Element) => Value;
  show?: Show;
  /** Where it stands. This follows when what it belongs to is moved. */
  place?: true;
}
const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const plain: Show = (value) =>
  typeof value === 'number' ? metres(value) : (value?.replace(/[-_]/g, ' ') ?? '');
const angle: Show = (value) => degrees(Number(value ?? 0));
const named: Show = (value, nameOf) => nameOf(String(value));
const materials = new Map(assetCatalog.map((a): [string, string] => [a.id, a.name]));
const finish: Show = (value, nameOf) => {
  const name = materials.get(String(value));
  return name ? shortAssetName(name) : capital(plain(value, nameOf));
};
// Openings stand where their wall and offset put them, so their place is not a value.
const free = (e: Element, value: number): Value => (e.opening ? undefined : value);
/** What can change about an element, the most telling first. */
export const elementFields: ElementField[] = [
  { word: 'element type', read: (e) => e.architecture?.type },
  { word: 'name', read: (e) => e.name },
  { word: 'from floor', read: (e) => e.circulation?.from, show: named },
  { word: 'to floor', read: (e) => e.circulation?.to, show: named },
  { word: 'floor', read: (e) => e.levelId, show: named },
  { word: 'room', read: (e) => e.opening?.roomId, show: named },
  { word: 'wall', read: (e) => e.opening?.wall },
  { word: 'width', read: (e) => e.width },
  { word: 'depth', read: (e) => e.depth },
  { word: 'opening height', read: (e) => e.opening?.height },
  { word: 'sill height', read: (e) => e.opening?.sill },
  { word: 'offset', read: (e) => e.opening?.offset, place: true },
  {
    word: (e) => (e.kind === 'room' ? 'wall height' : 'height or thickness'),
    read: (e) => e.height,
  },
  { word: 'landing length', read: (e) => e.circulation?.landing },
  { word: 'rotation', read: (e) => e.rotation, show: angle },
  { word: 'X position', read: (e) => free(e, e.x), place: true },
  { word: 'Y position', read: (e) => free(e, e.y), place: true },
  {
    word: 'height above floor',
    read: (e) => e.architecture?.offset ?? e.elevationOffset,
  },
  { word: 'interior finish', read: (e) => e.finishes?.interior, show: finish },
  { word: 'exterior finish', read: (e) => e.finishes?.exterior, show: finish },
  { word: 'wall thickness', read: (e) => e.finishes?.thickness },
  {
    word: (e) => (e.kind === 'room' ? 'floor finish' : 'material'),
    read: (e) => e.material,
    show: finish,
  },
  {
    word: 'destination',
    read: (e) => e.opening?.destinationId,
    show: (id, nameOf) => (id === undefined ? 'outside' : nameOf(String(id))),
  },
  { word: 'hinge', read: (e) => e.opening?.hinge },
  { word: 'swing', read: (e) => e.opening?.swing },
  {
    word: 'position relative to',
    read: (e) => e.architecture?.anchor,
    show: (anchor) => (anchor === 'site' ? 'plot' : 'house'),
  },
];
export function describe(
  { word, read, show = plain }: ElementField,
  [before, after]: readonly [Element, Element],
  nameOf: NameOf,
): string {
  const [was, now] = [read(before), read(after)];
  const what = `${who(after)} ${typeof word === 'string' ? word : word(after)}`;
  const value = show(now, nameOf);
  return typeof was === 'number'
    ? `${what} ${show(was, nameOf)} → ${value}`
    : `${what} ${value}`;
}
