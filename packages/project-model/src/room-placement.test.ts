import { expect, it } from 'vitest';
import { defaultBuilding } from './building/building-schema';
import { newBuildingRoom } from './building/building-room';
import type { ModelElement } from './element-schema';
function room(width: number): ModelElement {
  return {
    id: 'R1',
    name: 'Existing room',
    kind: 'room',
    x: 2,
    y: 2,
    width,
    depth: 12,
    rotation: 0,
    material: 'stone',
    levelId: 'G',
  };
}
it('finds a three-metre strip missed by the fixed placement grid', (): void => {
  const next = newBuildingRoom(defaultBuilding(), [room(13)], 'G');
  expect(next.x).toBe(15);
  expect(next.width).toBe(3);
});
it('rejects a full footprint without placing a room over existing space', (): void => {
  expect(() => newBuildingRoom(defaultBuilding(), [room(16)], 'G')).toThrow('No free');
});
