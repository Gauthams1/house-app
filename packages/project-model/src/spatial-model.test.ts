import { expect, it } from 'vitest';
import { projectFileSchema, parseProject } from './project-file';
import type { ModelElement, Opening } from './element-schema';
import { changedElements, draggedElement, deletedElements } from './spatial-edits';
import { wallParts } from './wall-parts';
import { accessWarnings, wallOpenings } from './opening-intervals';
const room: ModelElement = {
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
const opening: Opening = {
  roomId: 'R1',
  wall: 'north',
  offset: 1,
  height: 2.1,
  swing: 'in',
  hinge: 'left',
};
const door: ModelElement = {
  id: 'D1',
  name: 'Door',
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
    swing: 'in',
    hinge: 'left',
  },
};
const sofa: ModelElement = {
  id: 'F1',
  name: 'Sofa',
  kind: 'furniture',
  x: 2,
  y: 2,
  width: 1,
  depth: 1,
  rotation: 0,
  material: 'stone',
  roomId: 'R1',
};
const all = [room, door, sofa];
function valid(elements: ModelElement[]): boolean {
  return projectFileSchema.safeParse({ version: 1, name: 'Fixture', elements }).success;
}
it('keeps legacy projects readable without adding geometry', (): void => {
  const file = parseProject(
    JSON.stringify({ version: 1, name: 'Legacy', elements: [room] }),
  );
  expect(file.elements).toEqual([room]);
});
it('moves rooms with furniture and hosted door anchors', (): void => {
  const moved = changedElements(all, { ...room, x: 3, y: 2 });
  expect(moved[1]).toMatchObject({ x: 4, y: 2, rotation: -90 });
  expect(moved[2]).toMatchObject({ x: 5, y: 4 });
  expect(valid(moved)).toBe(true);
});
it('rotates contained furniture and wall anchors with rooms', (): void => {
  const moved = changedElements(all, { ...room, rotation: 90 });
  expect(moved[1]?.x).toBeCloseTo(0);
  expect(moved[1]?.y).toBeCloseTo(1);
  expect(moved[2]?.x).toBeCloseTo(-2);
  expect(moved[2]).toMatchObject({ y: 2, rotation: 90 });
});
it('cuts walls into side segments and a header above the opening', (): void => {
  expect(wallParts(room, 'north', all)).toEqual([
    { wall: 'north', start: 0, length: 1, bottom: 0, height: 2.8 },
    { wall: 'north', start: 1, length: 0.9, bottom: 2.1, height: 2.8 - 2.1 },
    { wall: 'north', start: 1.9, length: 2.1, bottom: 0, height: 2.8 },
  ]);
});
it('rejects missing hosts, overlapping openings and stranded door spans', (): void => {
  expect(valid([room, { ...door, opening: { ...opening, roomId: 'missing' } }])).toBe(
    false,
  );
  expect(valid([room, door, { ...door, id: 'D2' }])).toBe(false);
  expect(valid([{ ...room, width: 1 }, door])).toBe(false);
});
it('projects dragged doors onto a valid host wall interval', (): void => {
  const moved = draggedElement(door, { x: 4, y: 3.9 }, all);
  expect(moved.opening).toMatchObject({ wall: 'east', offset: 3.1 });
  expect(moved).toMatchObject({ x: 4, y: 3.1 });
});
it('cuts the destination wall and warns when adjacency is lost', (): void => {
  const next: ModelElement = { ...room, id: 'R2', y: -4 };
  const connected = { ...door, opening: { ...opening, destinationId: 'R2' } };
  expect(wallOpenings(next, 'south', [room, next, connected])).toHaveLength(1);
  const detached = { ...next, y: -5 };
  expect(accessWarnings(room, [room, detached, connected])).toContain(
    'D1: destination no longer meets this doorway.',
  );
});
it('deleting a host removes doors and detaches retained furniture', (): void => {
  expect(deletedElements(all, 'R1')).toEqual([{ ...sofa, roomId: undefined }]);
});
it('round trips door metadata through validated project files', (): void => {
  const file = parseProject(
    JSON.stringify({ version: 1, name: 'Fixture', elements: all }),
  );
  expect(file.elements).toEqual(all);
});
