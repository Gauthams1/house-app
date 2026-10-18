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
  ['North lawn', 'lawn', 'G', 1, 1, 19.5, 6.5, 0.08, -0.15, 'lawn'],
  ['South lawn', 'lawn', 'G', 1, 26.5, 2.5, 8.5, 0.08, -0.15, 'lawn'],
  ['West lawn', 'lawn', 'G', 0.3, 8, 2.1, 18, 0.08, -0.15, 'lawn'],
  ['North entry path', 'path', 'G', 9.8, 0, 1.8, 8, 0.1, -0.1, 'stone'],
  ['Basement turning apron', 'apron', 'B1', 6, 23.5, 20.2, 5.7, 0.18, -0.18, 'stone'],
  ['Ramp east retaining wall', 'retaining', 'B1', 26, 1, 0.2, 28.2, 3.4, 0, 'stone'],
  ['North boundary west', 'boundary', 'G', 0, 0.2, 9.8, 0.18, 1.5, 0, 'plaster'],
  ['North boundary middle', 'boundary', 'G', 11.6, 0.2, 10.9, 0.18, 1.5, 0, 'plaster'],
  ['Vehicle gate', 'gate', 'G', 22.5, 0.2, 3.4, 0.12, 1.5, 0, 'metal'],
  ['Pedestrian gate', 'gate', 'G', 9.8, 0.2, 1.8, 0.12, 1.5, 0, 'metal'],
  ['West boundary', 'boundary', 'G', 0, 0, 0.18, 36, 1.5, 0, 'plaster'],
  ['East boundary', 'boundary', 'G', 27.8, 0, 0.18, 36, 1.5, 0, 'plaster'],
  ['South boundary', 'boundary', 'G', 0, 35.9, 28, 0.18, 1.5, 0, 'plaster'],
];
export function villaSite(): ModelElement[] {
  return [...rows.map(siteComponent), ...planting(), ...lights()];
}
function siteComponent(r: Row, i: number): ModelElement {
  const [name, type, levelId, x, y, width, depth, height, offset, material] = r;
  return {
    id: `S${String(i)}`,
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
    architecture: { type, offset, anchor: 'site' },
  };
}
function planting(): ModelElement[] {
  return Array.from({ length: 10 }, (_, i): ModelElement =>
    siteComponent(
      [
        `Tropical planting ${String(i + 1)}`,
        'planting',
        'G',
        i < 5 ? 1 : 20.1,
        3 + (i % 5) * 6.8,
        1.5,
        1.5,
        3,
        0,
        'foliage',
      ],
      20 + i,
    ),
  );
}
function lights(): ModelElement[] {
  return [4, 8, 14, 18].map((x, i): ModelElement =>
    siteComponent(
      ['Warm veranda downlight', 'light', 'G', x, 9.2, 0.15, 0.15, 0.08, 3.05, 'metal'],
      40 + i,
    ),
  );
}
