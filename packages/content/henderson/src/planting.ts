import type { ModelElement } from '@house/project-model';
import { plotX, plotY } from './layout';

type Species =
  'SAGUARO' | 'PALOVERDE' | 'OCOTILLO' | 'AGAVE' | 'BARREL' | 'GRASS' | 'YUCCA';
const SIZE: Record<Species, [number, number]> = {
  SAGUARO: [2.11, 1.81],
  PALOVERDE: [4.7, 5],
  OCOTILLO: [2.35, 2.22],
  AGAVE: [1.71, 1.66],
  BARREL: [0.78, 0.79],
  GRASS: [1.72, 1.73],
  YUCCA: [1.43, 1.42],
};
// species, concept x, concept z (positions follow the concept render's planting plan)
const plan: [Species, number, number][] = [
  ['SAGUARO', 58, 16],
  ['SAGUARO', -70, 22],
  ['PALOVERDE', -38, 27],
  ['PALOVERDE', 62, 30],
  ['PALOVERDE', -74, 8],
  ['OCOTILLO', 53, 22],
  ['OCOTILLO', 55.5, 24],
  ['OCOTILLO', -58, 20],
  ...[-30, -22, -6, 1, 14, 26, 34, -44, 47].map((x): [Species, number, number] => [
    'AGAVE',
    x,
    19.5,
  ]),
  ...[
    [-26, 23],
    [-3, 24],
    [10, 22],
    [22, 25],
    [-40, 22],
    [30, 23],
  ].map(([x = 0, z = 0]): [Species, number, number] => ['BARREL', x, z]),
  ...[-17, -10, -1, 9, 18, -34, 40].map((x, i): [Species, number, number] => [
    'GRASS',
    x,
    21 + (i % 3) * 0.7,
  ]),
  ['YUCCA', -50, 17],
  ['YUCCA', 20, 17.5],
];
export function hendersonPlanting(): ModelElement[] {
  return plan.map(([species, x, z], i): ModelElement => {
    const [width, depth] = SIZE[species];
    return {
      id: `HP-${String(i + 1)}`,
      name: `${species.charAt(0)}${species.slice(1).toLowerCase()} ${String(i + 1)}`,
      kind: 'furniture',
      levelId: 'G',
      x: plotX(x) / 100,
      y: plotY(z) / 100,
      width,
      depth,
      rotation: (i * 47) % 360,
      material: 'foliage',
      assetId: `LAND-${species}-001`,
    };
  });
}
