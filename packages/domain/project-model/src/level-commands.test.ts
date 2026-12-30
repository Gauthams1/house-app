import { expect, it } from 'vitest';
import { applyBuildingCommand } from './building/building-commands';
import { defaultBuilding } from './building/building-schema';
import type { BuildingLevel } from './building/building-schema';
import type { ProjectFile } from './project-file';
import { referenceVilla } from './reference-villa';
type Kinds = ('upper' | 'basement')[];
function added(file: ProjectFile, kinds: Kinds): BuildingLevel[] {
  const known = file.building?.levels.length ?? 0;
  const next = kinds.reduce(
    (result, kind) => applyBuildingCommand(result, { type: 'level-add', kind }),
    file,
  );
  return next.building?.levels.slice(known) ?? [];
}
const plain = (): ProjectFile => ({
  version: 1,
  name: 'House',
  elements: [],
  building: defaultBuilding(),
});
it('names new floors the way the house names its floors', () => {
  const up = added(plain(), ['upper', 'upper', 'basement', 'basement']);
  expect(up.map((l) => l.name)).toEqual([
    'First floor',
    'Second floor',
    'Basement',
    'Basement 2',
  ]);
  expect(added(referenceVilla('Villa'), ['upper']).map((l) => l.name)).toEqual([
    'Second',
  ]);
});
it('counts on when there is no word for a floor', () => {
  const kinds: Kinds = Array.from({ length: 7 }, () => 'upper');
  expect(added(plain(), kinds).at(-1)).toMatchObject({ id: 'L7', name: 'Floor 7' });
});
it('puts a floor clear of the rooms below it, in the steps of the house', () => {
  expect(added(plain(), ['upper', 'basement']).map((l) => l.elevation)).toEqual([3, -3]);
  const [second, lower] = added(referenceVilla('Villa'), ['upper', 'basement']);
  expect([second?.elevation, lower?.elevation]).toEqual([6.9, -6.3]);
});
it('puts a copy of a floor on top, clear of the highest rooms', () => {
  const villa = applyBuildingCommand(referenceVilla('Villa'), {
    type: 'level-copy',
    id: 'G',
  });
  expect(villa.building?.levels.at(-1)).toMatchObject({ kind: 'upper', elevation: 6.9 });
});
