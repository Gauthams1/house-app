import type { ModelElement, componentTypes } from '@house/project-model';
import { metres, rect } from './layout';

type Kind = (typeof componentTypes)[number];
// name, type, level, x0, x1, z0, z1, height, vertical offset (concept units), material
type Row = [string, Kind, string, number, number, number, number, number, number, string];
const rows: Row[] = [
  ['Concrete plinth', 'slab', 'G', -50, 50, -22, 20.5, 0.95, -0.6, 'MAT-010'],
  ['Front canopy steel deck', 'canopy', 'G', -51, 50.5, 10, 18.4, 1.15, 11.7, 'MAT-013'],
  ['Canopy timber soffit', 'canopy', 'G', -51, 50.5, 10, 18.3, 0.3, 11.4, 'MAT-007'],
  ['West wing roof', 'roof', 'L1', -47.8, -24.2, -14.8, 4.2, 0.8, 11, 'MAT-013'],
  ['Gallery tower roof', 'roof', 'L1', -12.6, 3.8, -16.8, 0.8, 0.8, 15.5, 'MAT-013'],
  ['Glass living room roof', 'roof', 'L1', 2.2, 38.6, -8.6, 7.9, 0.8, 11.2, 'MAT-013'],
  ['Guest wing roof', 'roof', 'L1', 37.4, 47.8, -14.6, 3.8, 0.8, 9.6, 'MAT-013'],
  [
    'Glass living room cantilever slab',
    'slab',
    'L1',
    3.2,
    37,
    -8,
    7.4,
    0.5,
    0,
    'MAT-013',
  ],
  ['Brise-soleil west fins', 'screen', 'L1', -46.4, -44.2, -6, 3.9, 8.6, 1.9, 'timber'],
  ['Brise-soleil east fins', 'screen', 'L1', -28.8, -26.6, -6, 3.9, 8.6, 1.9, 'timber'],
];
const COLUMN_X = [-46, -29, -5.5, 12, 29, 46.2];

function component(r: Row, id: string): ModelElement {
  const [name, type, levelId, x0, x1, z0, z1, h, offset, material] = r;
  return {
    id,
    name,
    kind: 'component',
    levelId,
    ...rect({ x0, x1, z0, z1 }),
    height: metres(h),
    rotation: type === 'screen' ? 90 : 0,
    material,
    architecture: { type, offset: metres(offset), anchor: 'building' },
  };
}
function columns(): ModelElement[] {
  return COLUMN_X.map((x, i): ModelElement =>
    component(
      [
        `Canopy column ${String(i + 1)}`,
        'column',
        'G',
        x,
        x + 0.62,
        17.4,
        18.02,
        11.65,
        0,
        'MAT-013',
      ],
      `HC-COL-${String(i + 1)}`,
    ),
  );
}
function downlights(): ModelElement[] {
  return [-44, -32, -20, -8, 4, 16, 28, 40].map((x, i): ModelElement =>
    component(
      [
        `Canopy downlight ${String(i + 1)}`,
        'light',
        'G',
        x,
        x + 0.45,
        14.2,
        14.65,
        0.1,
        11.3,
        'MAT-013',
      ],
      `HC-LIT-${String(i + 1)}`,
    ),
  );
}
export function hendersonComponents(): ModelElement[] {
  return [
    ...rows.map((r, i): ModelElement => component(r, `HC-${String(i + 1)}`)),
    ...columns(),
    ...downlights(),
  ];
}

type SiteRow = [string, Kind, number, number, number, number, number, number, string];
// name, type, x0, x1, z0, z1, height, offset (concept units), material
const siteRows: SiteRow[] = [
  ['Stone retaining wall', 'retaining', -84, 84, -27, -24, 15, -1, 'MAT-003'],
  ['Entry paver walk', 'path', -16.5, -11.5, 16, 50, 0.1, 0.1, 'MAT-009'],
  ['Concrete driveway', 'apron', 23, 59, 13, 64, 0.3, 0, 'MAT-010'],
  ['Gravel bed west', 'path', -68, -16.5, 11.5, 24.5, 0.1, 0, 'MAT-011'],
  ['Gravel bed centre', 'path', -11.5, 23, 11.5, 24.5, 0.1, 0, 'MAT-011'],
  ['Plunge pool coping', 'slab', 15.5, 42.5, 23, 27, 0.7, 0, 'MAT-001'],
  ['Plunge pool water', 'slab', 16, 42, 23.5, 26.5, 0.05, 0.62, 'glass'],
];
export function hendersonSite(): ModelElement[] {
  return siteRows.map(
    ([name, type, x0, x1, z0, z1, h, offset, material], i): ModelElement => ({
      id: `HS-${String(i + 1)}`,
      name,
      kind: 'component',
      levelId: 'G',
      ...rect({ x0, x1, z0, z1 }),
      height: metres(h),
      rotation: 0,
      material,
      architecture: { type, offset: metres(offset), anchor: 'site' },
    }),
  );
}
