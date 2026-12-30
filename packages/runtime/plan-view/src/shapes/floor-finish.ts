import { assetCatalog } from '@house/project-model';
export const finishes = [
  'timber',
  'tile',
  'stone',
  'paving',
  'gravel',
  'grass',
  'concrete',
  'glass',
  'plain',
] as const;
export type FloorFinish = (typeof finishes)[number];
const rules: [RegExp, FloorFinish][] = [
  [/timber|wood|oak/i, 'timber'],
  [/tile|marble/i, 'tile'],
  [/grass|lawn/i, 'grass'],
  [/gravel|sand/i, 'gravel'],
  [/paving|paver/i, 'paving'],
  [/stone|travertine/i, 'stone'],
  [/concrete|asphalt/i, 'concrete'],
  [/glass/i, 'glass'],
];
const names = new Map(assetCatalog.map((a) => [a.id, a.name]));
const known = new Map<string, FloorFinish>();
/** Which drawn hatch stands for a material. */
export function floorFinish(material: string): FloorFinish {
  const found = known.get(material);
  if (found) return found;
  const text = `${material} ${names.get(material) ?? ''}`;
  const finish = rules.find(([pattern]) => pattern.test(text))?.[1] ?? 'plain';
  known.set(material, finish);
  return finish;
}
