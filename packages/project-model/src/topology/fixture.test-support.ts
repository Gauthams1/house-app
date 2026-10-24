import { defaultBuilding } from '../building/building-schema';
import { resolveOpening } from '../spatial-geometry';
import type { ModelElement } from '../element-schema';
import type { ProjectFile } from '../project-file';
export function topologyFixture(): ProjectFile {
  const a: ModelElement = {
    id: 'A',
    name: 'Living',
    kind: 'room',
    levelId: 'G',
    x: 3,
    y: 3,
    width: 4,
    depth: 6,
    height: 2.8,
    rotation: 0,
    material: 'wood',
  };
  const b: ModelElement = { ...a, id: 'B', name: 'Dining', x: 7 };
  const door = fixtureDoor();
  const window: ModelElement = {
    ...door,
    id: 'V',
    name: 'Window',
    kind: 'window',
    width: 1.2,
    opening: {
      roomId: 'A',
      wall: 'north',
      offset: 1,
      height: 1.2,
      sill: 0.9,
      hinge: 'left',
      swing: 'in',
    },
  };
  const elements = [a, b, door, window];
  return {
    version: 1,
    name: 'Topology test',
    building: defaultBuilding(),
    elements: elements.map((e) => resolveOpening(e, elements)),
  };
}

function fixtureDoor(): ModelElement {
  return {
    id: 'D',
    name: 'Door',
    kind: 'door',
    levelId: 'G',
    x: 7,
    y: 4,
    width: 0.9,
    depth: 0.1,
    rotation: 0,
    material: 'wood',
    opening: {
      roomId: 'A',
      wall: 'east',
      offset: 1,
      height: 2.1,
      hinge: 'left',
      swing: 'in',
      destinationId: 'B',
    },
  };
}
