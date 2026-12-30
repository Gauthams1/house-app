import { expect, it } from 'vitest';
import { Box3, Mesh, Raycaster, Vector3 } from 'three';
import type { Group, BufferGeometry } from 'three';
import type { Element } from '@house/editor-state';
import { disposeObject } from '../dispose';
import { doorMesh } from './door-mesh';
import { windowMesh } from './window-mesh';
import { roomMesh } from './room-mesh';

const door: Element = {
  id: 'door',
  name: 'Door',
  kind: 'door',
  x: 0,
  y: 0,
  width: 0.9,
  depth: 0.12,
  rotation: 0,
  material: 'timber',
};
const opening = {
  roomId: 'room',
  wall: 'north',
  height: 2.1,
  offset: 1,
  hinge: 'left',
  swing: 'in',
} as const;

function budget(group: Group): [number, number] {
  let meshes = 0,
    triangles = 0;
  group.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const geometry = child.geometry as BufferGeometry;
    meshes += 1;
    triangles += (geometry.index?.count ?? geometry.getAttribute('position').count) / 3;
  });
  return [meshes, triangles];
}

it('keeps profiled panels and lever sets on the hinged leaf within three meshes', () => {
  for (const hinge of ['left', 'right'] as const) {
    const group = doorMesh({ ...door, opening: { ...opening, hinge } });
    const [count, triangles] = budget(group);
    expect(count).toBe(3);
    expect(triangles).toBeLessThan(600);
    const leaf = group.children[1];
    expect(leaf?.position.z).toBe(hinge === 'left' ? 0 : door.width);
    expect(new Box3().setFromObject(group).min.y).toBeCloseTo(0);
    disposeObject(group);
  }
});

it('lines a doorway in front of the cut edge of the wall, not in its plane', () => {
  const group = doorMesh({ ...door, opening });
  group.updateMatrixWorld(true);
  const lining = group.children[0];
  if (!lining) throw new Error('No frame');
  const reach = (x: number, y: number, z: number): number =>
    new Raycaster(new Vector3(0, 1, 0.45), new Vector3(x, y, z)).intersectObject(
      lining,
    )[0]?.distance ?? Infinity;
  expect(reach(0, 0, -1)).toBeCloseTo(0.446, 4);
  expect(reach(0, 0, 1)).toBeCloseTo(0.446, 4);
  expect(reach(0, 1, 0)).toBeCloseTo(1.096, 4);
  // The skirting is 14 mm deep. The casing covers its end.
  expect(new Box3().setFromObject(lining).max.x).toBeCloseTo(0.06 + 0.017, 4);
  disposeObject(group);
});

it('keeps a clear pane between the sill and stepped rails in two meshes', () => {
  const group = windowMesh({
    ...door,
    kind: 'window',
    width: 2,
    opening: { ...opening, sill: 0.9, height: 1.2 },
  });
  const [count, triangles] = budget(group);
  expect(count).toBe(2);
  expect(triangles).toBeLessThan(200);
  group.updateMatrixWorld(true);
  const ray = new Raycaster(new Vector3(1, 1.3, 0.6), new Vector3(-1, 0, 0));
  const hits = ray.intersectObject(group, true);
  expect(hits.length).toBeGreaterThan(0);
  expect(hits.every((hit) => hit.object === group.children[0])).toBe(true);
  disposeObject(group);
});

it('keeps wall UVs aligned through a doorway and skirting clear of its opening', () => {
  const room: Element = { ...door, id: 'room', kind: 'room', width: 6, depth: 4 };
  const group = roomMesh(room, [room, { ...door, opening }]);
  group.updateMatrixWorld(true);
  const ray = new Raycaster(new Vector3(1.002, 0.04, 0.4), new Vector3(0, 0, -1), 0, 0.8);
  expect(ray.intersectObject(group, true)).toHaveLength(0);
  ray.ray.origin.set(1.4, 2.5, 0.4);
  const hit = ray.intersectObject(group, true)[0];
  expect(hit?.uv?.x).toBeCloseTo(1.4);
  expect(hit?.uv?.y).toBeCloseTo(2.5);
  disposeObject(group);
});
