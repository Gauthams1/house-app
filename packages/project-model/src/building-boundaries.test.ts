import { expect, it } from 'vitest';
import {
  applyBuildingCommand,
  defaultBuilding,
  projectFileSchema,
  circulationMetrics,
  hasOutsideRoute,
  wallQuantities,
} from './index';
import type { ProjectFile, ModelElement } from './index';
const room: ModelElement = {
  id: 'R1',
  name: 'Room',
  kind: 'room',
  x: 2,
  y: 2,
  width: 5,
  depth: 4,
  rotation: 0,
  material: 'stone',
  levelId: 'G',
};
function file(): ProjectFile {
  return { version: 1, name: 'Fixture', building: defaultBuilding(), elements: [room] };
}
it('rejects an unhosted window and a cross-floor opening host', (): void => {
  const model = applyBuildingCommand(file(), {
    type: 'window',
    roomId: 'R1',
    wall: 'north',
  });
  const window = model.elements[1];
  if (!window) throw new Error('Missing window');
  expect(
    projectFileSchema.safeParse({
      ...model,
      elements: [room, { ...window, opening: undefined }],
    }).success,
  ).toBe(false);
  expect(
    projectFileSchema.safeParse({
      ...model,
      elements: [room, { ...window, levelId: 'L1' }],
    }).success,
  ).toBe(false);
  expect(hasOutsideRoute('R1', model.elements)).toBe(false);
});
it.each([
  { width: 6 },
  {
    opening: {
      roomId: 'R1',
      wall: 'north',
      offset: 4,
      height: 1.2,
      sill: 0.9,
      hinge: 'left',
      swing: 'in',
    },
  },
  {
    opening: {
      roomId: 'R1',
      wall: 'north',
      offset: 0.1,
      height: 2,
      sill: 1,
      hinge: 'left',
      swing: 'in',
    },
  },
])('rejects invalid window edge/head/span', (change): void => {
  const model = applyBuildingCommand(file(), {
    type: 'window',
    roomId: 'R1',
    wall: 'north',
  });
  expect(
    projectFileSchema.safeParse({
      ...model,
      elements: model.elements.map((e) =>
        e.kind === 'window' ? { ...e, ...change } : e,
      ),
    }).success,
  ).toBe(false);
});
it('computes the 0.6 m rise / 7.2 m run ramp fixture', (): void => {
  const building = defaultBuilding();
  building.levels.push({
    id: 'L1',
    name: 'Landing',
    kind: 'upper',
    elevation: 0.6,
    height: 2.8,
  });
  const ramp: ModelElement = {
    ...room,
    kind: 'ramp',
    depth: 7.2,
    circulation: { from: 'G', to: 'L1', landing: 1.2 },
  };
  expect(circulationMetrics(ramp, { building }).slope).toBeCloseTo(1 / 12);
});
it('subtracts a true window from shared physical wall net area', (): void => {
  const model = applyBuildingCommand(file(), {
    type: 'window',
    roomId: 'R1',
    wall: 'north',
  });
  const quantities = wallQuantities(model);
  const north = quantities.find((w): boolean => w.wall === 'north');
  expect(north?.netArea).toBeCloseTo(5 * 2.8 - 1.2 * 1.2);
});
it('rejects arbitrary survey polygon fields explicitly', (): void => {
  const model = file();
  expect(
    projectFileSchema.safeParse({
      ...model,
      building: {
        ...model.building,
        polygon: [
          [0, 0],
          [1, 1],
          [2, 0],
        ],
      },
    }).success,
  ).toBe(false);
});
