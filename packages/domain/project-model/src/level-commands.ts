import type { ProjectFile } from './project-file';
import type { BuildingLevel } from './building/building-schema';
export function editLevel(file: ProjectFile, { level }: { level: BuildingLevel }): void {
  const building = file.building;
  if (!building) return;
  building.levels = building.levels.map((l) => (l.id === level.id ? level : l));
}
export function uniqueLevelId(file: ProjectFile, prefix: string): string {
  let n = 1;
  while (file.building?.levels.some((l): boolean => l.id === `${prefix}${String(n)}`))
    n += 1;
  return `${prefix}${String(n)}`;
}
/** Usual thickness between the rooms of one floor and the floor above, in metres. */
const SLAB = 0.2;
const byElevation = (a: BuildingLevel, b: BuildingLevel): number =>
  a.elevation - b.elevation;
const centimetres = (metres: number): number => Math.round(metres * 100) / 100;
/** Where a floor on top of the house starts: as far up as the last step, or its rooms. */
export function elevationAbove(levels: BuildingLevel[]): number {
  const [top, below] = [...levels].sort(byElevation).reverse();
  if (!top) return 0;
  const step = below ? top.elevation - below.elevation : 0;
  return centimetres(top.elevation + Math.max(step, top.height + SLAB));
}
const numbers = ['Ground', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
/** The name of the next floor up or down, in the way this house names its floors. */
function nextName(levels: BuildingLevel[], kind: 'basement' | 'upper'): string {
  const below = levels.filter((l): boolean => l.elevation < 0).length;
  if (kind === 'basement') return below ? `Basement ${String(below + 1)}` : 'Basement';
  const number = levels.length - below;
  const word = numbers[number];
  if (!word) return `Floor ${String(number)}`;
  return levels.some((l): boolean => /floor$/i.test(l.name)) ? `${word} floor` : word;
}
export function addLevel(
  file: ProjectFile,
  { kind }: { kind: 'basement' | 'upper' },
): void {
  const building = file.building;
  if (!building) return;
  const { levels } = building;
  const lowest = Math.min(...levels.map((l): number => l.elevation));
  const height = 2.8;
  levels.push({
    id: uniqueLevelId(file, kind === 'basement' ? 'B' : 'L'),
    name: nextName(levels, kind),
    kind,
    elevation:
      kind === 'basement' ? centimetres(lowest - height - SLAB) : elevationAbove(levels),
    height,
  });
}
