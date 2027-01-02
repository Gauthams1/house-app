import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { applyBuildingCommand } from './building/building-commands';
import { parseProject } from './project-file';
import type { ProjectFile } from './project-file';
import type { ModelElement } from './element-schema';
const text = readFileSync(
  new URL('./examples/test-mcp.house.json', import.meta.url),
  'utf8',
);
const older = (assetId: string, width: number, depth: number): string =>
  text.replace(
    '"width":2.205,"depth":4.985,"rotation":0,"material":"red","assetId":"CAR-es350","height":1.945',
    `"width":${String(width)},"depth":${String(depth)},"rotation":0,"material":"red","assetId":"${assetId}","height":1.5`,
  );
it.each([
  ['VEH-CAR', 2, 4.8, { assetId: 'CAR-glc', width: 2.1, depth: 4.568, height: 1.62 }],
  ['CAR-es350', 2.08, 4.975, {}],
  ['CAR-gls', 2.03, 5.21, {}],
])('opens an older project with %s in its real size, where it stood', (...row) => {
  const [id, width, depth, change] = row;
  const old = parseProject(older(id, width, depth));
  const now = parseProject(text);
  const car = (file: ProjectFile): ModelElement | undefined =>
    file.elements.find((e) => e.id === 'F2');
  expect(car(old)).toEqual({ ...car(now), ...change });
});
it('leaves a car alone that somebody resized', () => {
  const file = parseProject(older('CAR-es350', 2.5, 5.5));
  expect(file.elements.find((e) => e.id === 'F2')).toMatchObject({
    width: 2.5,
    depth: 5.5,
    height: 1.5,
  });
});
it('places the car of today when an agent asks for an old one', () => {
  const placed = applyBuildingCommand(parseProject(text), {
    type: 'asset',
    assetId: 'CAR-gls',
    levelId: 'G',
  });
  expect(placed.elements.at(-1)?.assetId).toBe('CAR-es350');
});
