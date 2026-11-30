import type { ModelElement } from '../element-schema';
import type { componentTypes } from '../architecture-schema';
type Row = [
  string,
  (typeof componentTypes)[number],
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  string,
];
const rows: Row[] = [
  ['Flat roof', 'roof', 'L1', 2.6, 7.6, 16.8, 18.7, 0.25, 3.05, 'plaster'],
  ['North veranda floor', 'slab', 'G', 3, 8, 16, 3, 0.2, -0.2, 'MAT-004'],
  ['North veranda canopy', 'canopy', 'G', 2.4, 7.6, 17.2, 3.4, 0.22, 3.2, 'timber'],
  ['South balcony', 'balcony', 'L1', 3, 23.5, 16, 2.4, 0.2, -0.2, 'MAT-004'],
  ['South balcony glass guard', 'railing', 'L1', 3, 25.8, 16, 0.1, 1.1, 0, 'glass'],
  ['Balcony west guard', 'railing', 'L1', 3, 23.5, 0.1, 2.4, 1.1, 0, 'glass'],
  ['Balcony east guard', 'railing', 'L1', 18.9, 23.5, 0.1, 2.4, 1.1, 0, 'glass'],
  ['Roof north parapet', 'parapet', 'L1', 2.6, 7.6, 16.8, 0.15, 0.6, 3.3, 'plaster'],
  ['Roof south parapet', 'parapet', 'L1', 2.6, 26.15, 16.8, 0.15, 0.6, 3.3, 'plaster'],
  ['Roof west parapet', 'parapet', 'L1', 2.6, 7.6, 0.15, 18.7, 0.6, 3.3, 'plaster'],
  ['Roof east parapet', 'parapet', 'L1', 19.25, 7.6, 0.15, 18.7, 0.6, 3.3, 'plaster'],
  ['Stone facade spine', 'screen', 'G', 12.2, 7.7, 1.7, 0.35, 6.8, 0, 'MAT-003'],
  ['Timber fins', 'screen', 'L1', 18.7, 8, 0.2, 3, 2.9, 0, 'timber'],
  ['Void north guard', 'railing', 'L1', 8.5, 12.1, 4, 0.1, 1.1, 0, 'glass'],
  ['Void south guard', 'railing', 'L1', 8.5, 16, 4, 0.1, 1.1, 0, 'glass'],
  ['Void west guard', 'railing', 'L1', 8.5, 12.1, 0.1, 4, 1.1, 0, 'glass'],
  ['Void east guard', 'railing', 'L1', 12.4, 12.1, 0.1, 4, 1.1, 0, 'glass'],
  ['Rear dining terrace', 'path', 'G', 4, 29.5, 12, 5, 0.1, -0.1, 'MAT-004'],
  ['Rear dining canopy', 'canopy', 'G', 4, 29.5, 12, 4, 0.2, 2.8, 'timber'],
];
export function villaComponents(): ModelElement[] {
  return [
    ...rows.map(component),
    ...columns(),
    ...rearColumns(),
    ...solar(),
    livingVoid(),
  ];
}
function component(r: Row, i: number): ModelElement {
  const [name, type, levelId, x, y, width, depth, height, offset, material] = r;
  return {
    id: `A${String(i)}`,
    name,
    kind: 'component',
    levelId,
    x,
    y,
    width,
    depth,
    height,
    rotation: 0,
    material,
    architecture: { type, offset, anchor: 'building' },
  };
}
function columns(): ModelElement[] {
  return [3.2, 7.2, 13.6, 18.5].map((x, i): ModelElement =>
    component(
      ['Veranda column', 'column', 'G', x, 8.2, 0.25, 0.25, 3.2, 0, 'plaster'],
      40 + i,
    ),
  );
}
function solar(): ModelElement[] {
  return Array.from({ length: 12 }, (_, i): ModelElement =>
    component(
      [
        `Solar panel ${String(i + 1)}`,
        'solar',
        'L1',
        4 + (i % 4) * 2.2,
        18 + Math.floor(i / 4) * 2.1,
        1.1,
        1.9,
        0.08,
        3.6,
        'solar',
      ],
      50 + i,
    ),
  );
}
function livingVoid(): ModelElement {
  return {
    id: 'V1',
    name: 'Open to living below',
    kind: 'void',
    levelId: 'L1',
    roomId: 'FG',
    x: 8.6,
    y: 12.2,
    width: 3.8,
    depth: 3.8,
    height: 0.15,
    rotation: 0,
    material: 'none',
  };
}

function rearColumns(): ModelElement[] {
  return [4.2, 15.5].map((x, i): ModelElement =>
    component(
      ['Rear terrace column', 'column', 'G', x, 32.8, 0.25, 0.25, 2.8, 0, 'plaster'],
      70 + i,
    ),
  );
}
