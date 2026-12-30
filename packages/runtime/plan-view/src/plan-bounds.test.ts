import { expect, it } from 'vitest';
import { defaultBuilding } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { floorFrame, startOf } from './plan-bounds';
const building = defaultBuilding();
const room: Element = {
  ...{ id: 'R1', name: 'Hall', kind: 'room', material: 'stone', levelId: 'G' },
  ...{ x: 3, y: 4, width: 6, depth: 5, rotation: 0 },
};
it('shows the rooms of a floor', () => {
  const frame = floorFrame({ elements: [room], building, activeLevel: 'G' });
  expect(frame).toEqual({ minX: 3, minY: 4, width: 6, depth: 5 });
});
it('shows the plot for the first room, and the house on an empty floor above', () => {
  const upper = { id: 'L1', name: 'First', kind: 'upper' as const };
  const house = {
    ...building,
    levels: [...building.levels, { ...upper, elevation: 3, height: 2.8 }],
  };
  expect(floorFrame({ elements: [], building: house, activeLevel: 'G' })).toEqual({
    ...{ minX: 0, minY: 0, width: 24, depth: 20 },
  });
  expect(floorFrame({ elements: [], building: house, activeLevel: 'L1' })).toEqual({
    ...{ minX: 2, minY: 2, width: 16, depth: 12 },
  });
  const on = (activeLevel: string): string | undefined =>
    startOf({ elements: [], building: house, activeLevel })?.on;
  expect([on('G'), on('L1')]).toEqual(['plot', 'house']);
});
it('shows some ground to start on without a plot', () => {
  const frame = floorFrame({ elements: [], building: undefined, activeLevel: 'G' });
  expect(frame.width).toBeGreaterThan(5);
});
