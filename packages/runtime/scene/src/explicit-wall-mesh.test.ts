import { expect, it } from 'vitest';
import { Mesh } from 'three';
import {
  applyBuildingCommand,
  defaultBuilding,
  wallQuantities,
} from '@house/project-model';
import type { ProjectFile, ModelElement } from '@house/project-model';
import { explicitWallMesh } from './meshes/explicit-wall-mesh';
import { roomMesh } from './meshes/room-mesh';
import { disposeObject } from './dispose';
function fixture(): ProjectFile {
  const room: ModelElement = {
    id: 'A',
    name: 'Living',
    kind: 'room',
    levelId: 'G',
    x: 3,
    y: 3,
    width: 4,
    depth: 6,
    rotation: 0,
    material: 'wood',
  };
  return applyBuildingCommand(
    { version: 1, name: 'Render', building: defaultBuilding(), elements: [room] },
    { type: 'topology-migrate' },
  );
}
it('renders one explicit wall per boundary and no duplicate inferred room walls', () => {
  const f = fixture();
  const wall = f.elements.find((e) => e.architecture?.type === 'wall');
  const room = f.elements.find((e) => e.kind === 'room');
  if (!wall || !room) throw new Error('Fixture missing');
  const group = explicitWallMesh(wall, f.elements, false),
    floor = roomMesh(room, f.elements, false);
  expect(group.children).toHaveLength(1);
  expect(floor.children.some((e) => e.userData['wall'])).toBe(false);
  expect(wallQuantities(f)).toHaveLength(4);
  verifyMaterials(group);
  [group, floor].forEach(disposeObject);
});

function verifyMaterials(group: import('three').Group): void {
  const mesh = group.children[0];
  expect(mesh).toBeInstanceOf(Mesh);
  if (mesh instanceof Mesh) expect(mesh.material).toHaveLength(6);
}
