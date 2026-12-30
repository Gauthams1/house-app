import { assetCatalog, shortAssetName } from '@house/editor-state';
import { capital } from '../edit/words';
type Grain =
  | 'tile'
  | 'board'
  | 'slat'
  | 'pave'
  | 'block'
  | 'dot'
  | 'fleck'
  | 'blade'
  | 'vein'
  | 'grain'
  | 'glass';
export interface Look {
  colour: string;
  grain?: Grain | undefined;
}
/** Colour and joints of a surface by the words in its name; the first match wins. */
const looks: [RegExp, string, Grain?][] = [
  [/plain stone/i, '#d9d8d1'],
  [/sand/i, '#d8c39c', 'dot'],
  [/warm white/i, '#efe8da'],
  [/plaster/i, '#e9e8e2'],
  [/clad/i, '#b3a78f', 'block'],
  [/marble/i, '#ece3d3', 'tile'],
  [/travertine/i, '#d8c5a8', 'vein'],
  [/slat|soffit/i, '#a26c42', 'slat'],
  [/cabinet/i, '#b98a5c', 'grain'],
  [/oak/i, '#caa371', 'board'],
  [/timber|wood/i, '#b57f50', 'board'],
  [/pav/i, '#b9b3a6', 'pave'],
  [/concrete/i, '#b1b3b0', 'fleck'],
  [/gravel/i, '#b7ae9e', 'dot'],
  [/asphalt/i, '#585b5d', 'dot'],
  [/metal/i, '#2d3031'],
  [/solar/i, '#233a57', 'tile'],
  [/glass/i, '#cbdad6', 'glass'],
  [/lawn|grass|foliage/i, '#86a05f', 'blade'],
  [/brick/i, '#ae654a', 'pave'],
  [/stone/i, '#c3bfb4', 'block'],
];
/** Lines on a square of 24, about one third of a metre wide. */
export const grains: Record<Grain, string> = {
  tile: 'M12 0V24M0 12H24',
  board: 'M0 6H24M0 12H24M0 18H24M8 0V6M17 6V12M5 12V18M14 18V24',
  slat: 'M3 0V24M7 0V24M11 0V24M15 0V24M19 0V24M23 0V24',
  pave: 'M0 6H24M0 12H24M0 18H24M6 0V6M18 0V6M12 6V12M6 12V18M18 12V18M12 18V24',
  block: 'M0 7H24M0 16H24M10 0V7M17 7V16M5 7V16M13 16V24',
  dot: 'M3 4h1M9 2h1M15 5h1M21 3h1M6 9h1M12 10h1M18 9h1M3 14h1M9 15h1M15 14h1M21 15h1M6 20h1M12 21h1M18 20h1',
  fleck: 'M5 6h1M16 4h1M11 13h1M20 16h1M4 19h1',
  blade:
    'M4 9l1-4M10 7l1-4M17 9l1-4M7 16l1-4M14 15l1-4M21 17l1-4M4 23l1-4M11 23l1-4M18 23l1-4',
  vein: 'M0 5q8 3 24-1M0 12q10-3 24 1M0 19q9 3 24-1',
  grain: 'M4 0q2 12 0 24M10 0q-2 12 0 24M16 0q2 12 0 24M21 0q-1 12 0 24',
  glass: 'M3 13L13 3M9 20L20 9',
};
export function lookOf(name: string): Look {
  const found = looks.find(([words]): boolean => words.test(name));
  return found ? { colour: found[1], grain: found[2] } : { colour: '#cfccc4' };
}
/** Finishes that are not in the catalogue. The plan and the 3D view know them by word. */
const plain: Record<string, string> = {
  timber: 'Timber (starter)',
  stone: 'Plain stone',
};
export type Finish = [value: string, name: string];
const named = (assets: typeof assetCatalog): Finish[] =>
  assets.map((asset) => [asset.id, shortAssetName(asset.name)]);
const surfaces = named(assetCatalog.filter((asset) => Boolean(asset.texture)));
const words = (...list: string[]): Finish[] => list.map((word) => [word, capital(word)]);
const wallWords = words('plaster', 'brick', 'concrete', 'timber', 'stone', 'glass');
/** Finishes for a floor: the two plain ones, then every surface of the library. */
export const floorFinishes: Finish[] = [...Object.entries(plain), ...surfaces];
/** Finishes for a wall: six plain ones, then every surface of the library. */
export const wallFinishes: Finish[] = [...wallWords, ...surfaces];
/** What a building part or a plant can be made of. */
export const partMaterials: Finish[] = [
  ...wallWords,
  ...words('metal', 'foliage', 'lawn'),
  ['solar', 'Solar cells'],
  ...named(assetCatalog.filter((asset) => asset.category === 'Materials')),
];
/** A finish that a file brought along stays in the list, under its own name. */
export function withCurrent(finishes: Finish[], current: string): Finish[] {
  return !current || finishes.some(([value]): boolean => value === current)
    ? finishes
    : [[current, capital(current)], ...finishes];
}
