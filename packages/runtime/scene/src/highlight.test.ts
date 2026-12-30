import { expect, it } from 'vitest';
import { Group, Mesh, Scene, Vector3 } from 'three';
import type { Object3D } from 'three';
import type { Element } from '@house/editor-state';
import { Highlight, spaceOf } from './highlight';
import { roomMesh } from './meshes/room-mesh';
import type { SceneContext } from './scene-types';
const room = (id: string, x: number): Element => ({
  id,
  name: id,
  kind: 'room',
  x,
  y: 0,
  width: 4,
  depth: 3,
  height: 2.6,
  rotation: 0,
  material: 'stone',
  levelId: 'G',
});
/** Two rooms side by side: the wall between them is built once. */
const rooms = [room('West', 0), room('East', 4)];
const geometry = (part: Object3D | undefined): unknown =>
  part instanceof Mesh ? part.geometry : undefined;
it.each(['West', 'East'])('fills only the floor of the room %s', (id): void => {
  const model = new Group();
  model.add(...rooms.map((each) => roomMesh(each, rooms)));
  const highlight = new Highlight({ model, scene: new Scene() } as SceneContext);
  highlight.select(id);
  highlight.sync();
  const floor = model.getObjectByName(id)?.children[0];
  expect(highlight.fill.children.map(geometry)).toEqual([geometry(floor)]);
});
it.each(rooms)('goes around the whole space of $id, whoever has the wall', (each) => {
  const space = spaceOf(roomMesh(each, rooms));
  if (!space) throw new Error('No space');
  const low = new Vector3(-0.5, -0.5, -0.5).applyMatrix4(space.place);
  const high = new Vector3(0.5, 0.5, 0.5).applyMatrix4(space.place);
  expect(low.distanceTo(new Vector3(0, -0.15, 0))).toBeCloseTo(0);
  expect(high.distanceTo(new Vector3(4, 2.6, 3))).toBeCloseTo(0);
});
