import { expect, it } from 'vitest';
import { Raycaster, Vector3 } from 'three';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { roomMesh } from './meshes/room-mesh';
import { circulationMesh } from './meshes/circulation-mesh';
import { defaultBuilding, circulationMetrics } from '@house/project-model';
const room: Element = {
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
function hits(
  group: Group,
  origin: [number, number, number],
  direction: [number, number, number],
  far: number,
): number {
  group.updateMatrixWorld(true);
  return new Raycaster(
    new Vector3(...origin),
    new Vector3(...direction),
    0,
    far,
  ).intersectObject(group, true).length;
}
it('cuts a real window void while keeping wall below the sill and above the head', (): void => {
  const window: Element = {
    ...room,
    id: 'W1',
    name: 'Window',
    kind: 'window',
    width: 1.2,
    depth: 0.12,
    opening: {
      roomId: room.id,
      wall: 'north',
      offset: 0.5,
      height: 1.2,
      sill: 0.9,
      hinge: 'left',
      swing: 'in',
    },
  };
  const mesh = roomMesh(room, [room, window], false);
  expect(hits(mesh, [3, 1.3, 1], [0, 0, 1], 1.2)).toBe(0);
  expect(hits(mesh, [3, 0.4, 1], [0, 0, 1], 1.2)).toBeGreaterThan(0);
  expect(hits(mesh, [3, 2.4, 1], [0, 0, 1], 1.2)).toBeGreaterThan(0);
});
it('cuts a stair opening in the target slab and preserves neighboring floor', (): void => {
  const upper = { ...room, levelId: 'L1' };
  const stair: Element = {
    ...room,
    id: 'V1',
    kind: 'stair',
    x: 3,
    y: 3,
    width: 1.2,
    depth: 2,
    circulation: { from: 'G', to: 'L1', landing: 1 },
  };
  const mesh = roomMesh(upper, [upper, stair], false);
  mesh.position.y = 3;
  expect(hits(mesh, [3.5, 4, 4], [0, -1, 0], 2)).toBe(0);
  expect(hits(mesh, [5, 4, 2.5], [0, -1, 0], 2)).toBeGreaterThan(0);
});
it('builds steps, landings, guards and support for signed floor rises', (): void => {
  const building = defaultBuilding();
  building.levels.push({
    id: 'B1',
    name: 'Basement',
    kind: 'basement',
    elevation: -3,
    height: 2.8,
  });
  const stair: Element = {
    ...room,
    kind: 'stair',
    width: 1.2,
    depth: 4,
    circulation: { from: 'G', to: 'B1', landing: 1.2 },
  };
  const m = circulationMetrics(stair, { building });
  const mesh = circulationMesh(stair, {
    elements: [stair],
    building,
    selected: '',
    revision: 0,
    readOnly: false,
    mode: 'move',
    dark: false,
    textureRepeat: 1,
  });
  expect(m.rise).toBe(-3);
  expect(m.riser * m.risers).toBeCloseTo(3);
  expect(mesh.children.length).toBeGreaterThan(m.risers);
});
it('uses separate inside and outside wall materials', (): void => {
  const mesh = roomMesh(
    { ...room, finishes: { interior: 'plaster', exterior: 'brick', thickness: 0.3 } },
    [room],
    false,
  );
  expect(
    mesh.children.some(
      (child): boolean =>
        'material' in child &&
        Array.isArray(child.material) &&
        child.material.length === 2,
    ),
  ).toBe(true);
});
