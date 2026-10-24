import { expect, it } from 'vitest';
import { Raycaster, Vector3 } from 'three';
import {
  defaultBuilding,
  circulationClearance,
  landingSupported,
} from '@house/project-model';
import type { Element } from '@house/editor-state';
import { roomMesh } from './meshes/room-mesh';
const room: Element = {
  id: 'RG',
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
const ramp: Element = {
  ...room,
  id: 'V1',
  kind: 'ramp',
  x: 3,
  y: 3,
  width: 1.2,
  depth: 2,
  circulation: { from: 'G', to: 'B1', landing: 1 },
};
it('cuts the higher ground slab for a descending basement ramp and retains the basement floor', (): void => {
  const building = defaultBuilding();
  building.levels.push({
    id: 'B1',
    name: 'Basement',
    kind: 'basement',
    elevation: -3,
    height: 2.8,
  });
  const basement = { ...room, id: 'RB', levelId: 'B1' };
  const ground = roomMesh(room, [room, basement, ramp], false, { repeat: 1, building });
  ground.updateMatrixWorld(true);
  expect(
    new Raycaster(new Vector3(3.5, 1, 4), new Vector3(0, -1, 0), 0, 2).intersectObject(
      ground,
      true,
    ),
  ).toHaveLength(0);
  const lower = roomMesh(basement, [room, basement, ramp], false, {
    repeat: 1,
    building,
  });
  lower.position.y = -3;
  lower.updateMatrixWorld(true);
  expect(
    new Raycaster(new Vector3(3.5, -2, 4), new Vector3(0, -1, 0), 0, 2).intersectObject(
      lower,
      true,
    ).length,
  ).toBeGreaterThan(0);
});
it('reports actual modeled overhead slab clearance and landing support', (): void => {
  const building = defaultBuilding();
  building.levels.push(
    { id: 'L1', name: 'Floor 1', kind: 'upper', elevation: 3, height: 2.8 },
    { id: 'L2', name: 'Low overhead slab', kind: 'upper', elevation: 3.8, height: 2.8 },
  );
  const stair: Element = {
    ...ramp,
    kind: 'stair',
    circulation: { from: 'G', to: 'L1', landing: 1 },
  };
  const file = {
    version: 1 as const,
    name: 'Fixture',
    building,
    elements: [
      room,
      { ...room, id: 'RU', levelId: 'L1' },
      { ...room, id: 'RO', levelId: 'L2' },
      stair,
    ],
  };
  expect(circulationClearance(stair, file)).toBeCloseTo(0.65);
  expect(landingSupported(stair, file)).toBe(true);
});
