import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { applyBuildingCommand } from './building-commands';
import type { BuildingCommand } from './building-commands';
import { parseProject } from '../project-file';
import type { ProjectFile } from '../project-file';
import type { ModelElement } from '../element-schema';
import type { Building } from './building-schema';
import { objectBox, placementOverflows } from './placement-bounds';
const path = new URL('../examples/test-mcp.house.json', import.meta.url);
const load = (): ProjectFile => parseProject(readFileSync(path, 'utf8'));
function element(file: ProjectFile, id: string): ModelElement {
  const found = file.elements.find((e): boolean => e.id === id);
  if (!found) throw new Error(`fixture element ${id} missing`);
  return found;
}
function plotOf(file: ProjectFile): Building['plot'] {
  if (!file.building) throw new Error('fixture has no building');
  return file.building.plot;
}
const edit = (
  file: ProjectFile,
  id: string,
  change: Partial<ModelElement>,
): ProjectFile =>
  applyBuildingCommand(file, {
    type: 'element',
    element: { ...element(file, id), ...change },
  });
const rejection = (file: ProjectFile, command: BuildingCommand): string => {
  try {
    applyBuildingCommand(file, command);
  } catch (error) {
    return error instanceof Error ? error.message : '';
  }
  return '';
};
it('loads the legacy fixture although its cars overhang the plot by 0.4 m', (): void => {
  const file = load();
  const car = objectBox(element(file, 'F1'));
  expect(car.y).toBeCloseTo(-0.4, 6);
  expect(placementOverflows(file).get('F1')).toBeCloseTo(0.4, 6);
  expect(placementOverflows(file).get('V4')).toBe(0);
});
it('rejects moving a car outside the plot and names element, bounds and plot size', (): void => {
  const file = load();
  const message = rejection(file, {
    type: 'element',
    element: { ...element(file, 'F2'), x: 45, y: 10 },
  });
  expect(message).toContain('Car 2 (F2) would extend outside the plot');
  expect(message).toContain('x 44.00–46.00 m');
  expect(message).toContain('y 7.60–12.40 m');
  expect(message).toContain('31.00 × 32.64 m');
});
it('rejects a stair or ramp moved outside the plot', (): void => {
  const file = load();
  expect(
    rejection(file, { type: 'element', element: { ...element(file, 'V2'), x: 40 } }),
  ).toContain('Stair G to L1 (V2)');
  const ramp = { ...element(file, 'V4'), x: 29 };
  expect(rejection(file, { type: 'element', element: ramp })).toContain('(V4)');
});
it('rejects a house move that pushes an object out of the plot', (): void => {
  const message = rejection(load(), { type: 'move', x: 5, y: 2 });
  expect(message).toContain('would extend outside the plot');
});
it('never blocks an unrelated edit of a legacy file or an unchanged legacy object', (): void => {
  const file = load();
  expect(element(edit(file, 'F1', { name: 'Hatchback' }), 'F1').name).toBe('Hatchback');
  expect(element(edit(file, 'R1', { name: 'Garage bay' }), 'R1').name).toBe('Garage bay');
  const plot = { ...plotOf(file), north: 90 };
  const turned = applyBuildingCommand(file, { type: 'plot', plot });
  expect(turned.building?.plot.north).toBe(90);
});
it('only rejects a legacy object that is pushed further out, not one moved inward', (): void => {
  const file = load();
  expect(
    rejection(file, { type: 'element', element: { ...element(file, 'F1'), y: 1.5 } }),
  ).toContain('Car 1 (F1)');
  expect(element(edit(file, 'F1', { y: 3 }), 'F1').y).toBe(3);
});
it('rejects a batch atomically when a later command leaves the plot', (): void => {
  const file = load();
  const before = JSON.stringify(file);
  const batch: BuildingCommand = {
    type: 'batch',
    commands: [
      { type: 'element', element: { ...element(file, 'F3'), y: 6 } },
      { type: 'element', element: { ...element(file, 'F3'), x: 60 } },
    ],
  };
  expect(rejection(file, batch)).toContain('Car 3 (F3)');
  expect(JSON.stringify(file)).toBe(before);
});
it('rejects placing an asset whose footprint cannot fit on a tiny plot', (): void => {
  const plot = { width: 4, depth: 4, front: 0, rear: 0, left: 0, right: 0, north: 0 };
  const building = {
    plot,
    footprint: { x: 0, y: 0, width: 4, depth: 4, rotation: 0 },
    levels: [
      { id: 'G', name: 'Ground', kind: 'ground' as const, elevation: 0, height: 2.8 },
    ],
  };
  const file: ProjectFile = { version: 1, name: 'Tiny', elements: [], building };
  const message = rejection(file, { type: 'asset', assetId: 'VEH-CAR', levelId: 'G' });
  expect(message).toContain('Schematic passenger car');
  expect(message).toContain('4.00 × 4.00 m');
});
it('accepts an in-plot asset and lets a level copy repeat existing geometry', (): void => {
  const file = load();
  const placed = applyBuildingCommand(file, {
    type: 'asset',
    assetId: 'VEH-CAR',
    levelId: 'G',
  });
  expect(placed.elements).toHaveLength(file.elements.length + 1);
  const copied = applyBuildingCommand(file, { type: 'level-copy', id: 'G' });
  expect(copied.building?.levels).toHaveLength(5);
});
