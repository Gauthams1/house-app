import { expect, it } from 'vitest';
import { Mesh, MeshStandardMaterial, PerspectiveCamera, Group } from 'three';
import type { Object3D } from 'three';
import { defaultBuilding } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { modelChanged } from './redraw';
import { interiorWalls } from './meshes/interior-walls';
import { builtWallParts } from './meshes/owned-wall-parts';
import { roomMesh } from './meshes/room-mesh';
import { slabDepth } from './meshes/slab-mesh';
const room: Element = {
  id: 'A',
  name: 'Room',
  kind: 'room',
  x: 0,
  y: 0,
  width: 4,
  depth: 3,
  height: 2.8,
  rotation: 0,
  material: 'MAT-005',
  levelId: 'G',
  finishes: { interior: 'MAT-001', exterior: 'MAT-010', thickness: 0.2 },
};
const beside: Element = { ...room, id: 'B', x: 4 };
function spans(room: Element, all: Element[]): Record<string, [number, number]> {
  const parts = builtWallParts(room, all).filter(
    (p) => p.wall === 'north' || p.wall === 'south',
  );
  return Object.fromEntries(
    parts.map((p) => [p.wall, [p.start, p.start + p.length] as [number, number]]),
  );
}
it('closes the outer corners of a room and stops where the next room begins', () => {
  const alone = spans(room, [room]);
  for (const [from, to] of Object.values(alone)) {
    expect(from).toBeCloseTo(-0.0995);
    expect(to).toBeCloseTo(4.0995);
  }
  const joined = spans(room, [room, beside]);
  expect(joined['north']?.[0]).toBeCloseTo(-0.0995);
  expect(joined['north']?.[1]).toBeCloseTo(4);
});
const levels = (): ReturnType<typeof defaultBuilding> => {
  const building = defaultBuilding();
  building.levels.push(
    { id: 'L1', name: 'First', kind: 'upper', elevation: 3, height: 2.8 },
    { id: 'L2', name: 'Second', kind: 'upper', elevation: 7, height: 2.8 },
  );
  return building;
};
it('lets a floor reach down to the walls below it, or into the ground', () => {
  const building = levels();
  const first = { ...room, id: 'F', levelId: 'L1' };
  const second = { ...room, id: 'S', levelId: 'L2' };
  const all = [room, first, second];
  expect(slabDepth(room, all)).toBe(0.15);
  expect(slabDepth(room, all, building)).toBe(0.25);
  expect(slabDepth(first, all, building)).toBeCloseTo(0.2);
  // A wide gap stays open: a floor is no wall.
  expect(slabDepth(second, all, building)).toBe(0.6);
});
const floorOf = (group: Object3D): Mesh => group.children[0] as Mesh;
it('gives the edge of a floor the finish of the wall outside', () => {
  const [floor, glazed] = [room, { ...room, finishes: undefined }].map((e) =>
    floorOf(roomMesh(e, [e], { repeat: 1, building: levels() })),
  );
  const finishes = floor?.material as MeshStandardMaterial[];
  expect(finishes.map((m) => m.map?.userData['url'] as string)).toEqual([
    expect.stringContaining('MAT-005'),
    expect.stringContaining('MAT-010'),
  ]);
  expect(floor?.geometry.groups.map((g) => [g.materialIndex, g.count])).toEqual([
    [0, 12],
    [1, 24],
  ]);
  expect(glazed?.material).toBeInstanceOf(MeshStandardMaterial);
});
function visibleSides(model: Group, x: number, z: number): string[] {
  const camera = new PerspectiveCamera();
  camera.position.set(x, 12, z);
  interiorWalls({ model, camera });
  const sides = model.children.flatMap((group) =>
    group.children
      .filter((wall) => wall.visible && wall.userData['wall'] === true)
      .map((wall) => `${group.name} ${String(wall.userData['wallSide'])}`),
  );
  return [...new Set(sides)];
}
it('opens the outer walls in front of the camera and keeps walls between rooms', () => {
  const model = new Group().add(
    ...[room, beside].map((e) => {
      const group = roomMesh(e, [room, beside]);
      group.position.set(e.x, 0, e.y);
      return group;
    }),
  );
  Object.assign(model.userData, { view: 'interior' });
  modelChanged(model);
  const all = visibleSides(model, 4, 1.5);
  const corner = visibleSides(model, 20, -20);
  expect(all).toHaveLength(7);
  expect(corner).toHaveLength(4);
  expect(corner).toEqual(expect.arrayContaining(['A south', 'A west', 'B south']));
  expect(visibleSides(model, 4, 1.5)).toEqual(all);
});
