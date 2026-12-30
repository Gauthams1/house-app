import { expect, it } from 'vitest';
import { defaultBuilding } from '@house/project-model';
import type { BuildingLevel } from '@house/project-model';
import type { Element } from '../workspace-data';
import { floorRanges, houseRanges, plotRanges } from './site-ranges';
/** Plot 24 × 20 m, setbacks 2 m, house 16 × 12 m at 2, 2. */
const building = defaultBuilding();
const room: Element = {
  ...{ id: 'R1', name: 'Hall', kind: 'room', material: 'stone', levelId: 'G' },
  ...{ x: 3, y: 2, width: 6, depth: 4, rotation: 0 },
};
it('keeps the plot around the house and its setbacks', () => {
  expect(plotRanges(building)).toMatchObject({
    width: { lo: 20, hi: 200 },
    depth: { lo: 16, hi: 200 },
    front: { lo: 0, hi: 2 },
    left: { lo: 0, hi: 2 },
    rear: { lo: 0, hi: 6 },
    right: { lo: 0, hi: 6 },
  });
});
it('keeps the house around its rooms and inside the setbacks', () => {
  expect(houseRanges(building, [room])).toMatchObject({
    x: { lo: 2, hi: 6 },
    y: { lo: 2, hi: 6 },
    width: { lo: 7, hi: 20 },
    depth: { lo: 4, hi: 16 },
  });
});
it('measures a turned room by the ground that it covers', () => {
  const turned = { ...room, x: 8, rotation: 90 };
  expect(houseRanges(building, [turned]).depth.lo).toBeCloseTo(6);
  expect(houseRanges(building, [turned]).width.lo).toBeCloseTo(6);
});
it('lets an empty house shrink to almost nothing', () => {
  expect(houseRanges(building, []).width.lo).toBe(0.01);
});
it('keeps a floor between the floors below and above it', () => {
  const level = (id: string, elevation: number): BuildingLevel => ({
    ...{ id, name: id, height: 2.8, elevation },
    kind: elevation > 0 ? 'upper' : 'ground',
  });
  const levels = [level('G', 0), level('L1', 3), level('L2', 6)];
  const at = (id: string): number[] => {
    const floor = levels.find((l) => l.id === id) ?? level('G', 0);
    const { lo, hi } = floorRanges(floor, levels).elevation;
    return [lo, hi];
  };
  expect(at('L1')).toEqual([0.01, 5.99]);
  expect(at('L2')).toEqual([3.01, 99.99]);
});
