import { expect, it } from 'vitest';
import { Raycaster, Vector3 } from 'three';
import type { Element } from '@house/editor-state';
import { roomMesh } from './meshes/room-mesh';
import { disposeObject } from './dispose';
const room: Element = {
  id: 'R1',
  name: 'Room',
  kind: 'room',
  x: 0,
  y: 0,
  width: 4,
  depth: 4,
  rotation: 0,
  material: 'stone',
};
const door: Element = {
  id: 'D1',
  name: 'Entrance',
  kind: 'door',
  x: 1,
  y: 0,
  width: 0.9,
  depth: 0.1,
  rotation: -90,
  material: 'stone',
  opening: {
    roomId: 'R1',
    wall: 'north',
    offset: 1,
    height: 2.1,
    hinge: 'left',
    swing: 'in',
  },
};
it('a low ray passes through the actual doorway gap while other walls remain solid', (): void => {
  const mesh = roomMesh(room, [room, door], false);
  mesh.updateMatrixWorld(true);
  const openingHits = new Raycaster(
    new Vector3(1.4, 1, -1),
    new Vector3(0, 0, 1),
  ).intersectObject(mesh, true);
  const solidHits = new Raycaster(
    new Vector3(3, 1, -1),
    new Vector3(0, 0, 1),
  ).intersectObject(mesh, true);
  expect(openingHits[0]?.distance).toBeGreaterThan(4);
  expect(solidHits[0]?.distance).toBeLessThan(1.2);
  disposeObject(mesh);
});
it('the lintel above the doorway still blocks a high ray', (): void => {
  const mesh = roomMesh(room, [room, door], false);
  mesh.updateMatrixWorld(true);
  const hits = new Raycaster(
    new Vector3(1.4, 2.5, -1),
    new Vector3(0, 0, 1),
  ).intersectObject(mesh, true);
  expect(hits[0]?.distance).toBeLessThan(1.2);
  disposeObject(mesh);
});
