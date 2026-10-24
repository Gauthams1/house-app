import { it, expect } from 'vitest';
import { Raycaster, Vector3, Mesh } from 'three';
import { referenceVilla } from '@house/project-model';
import type { ModelElement } from '@house/project-model';
import { slabMesh } from './meshes/slab-mesh';
import { disposeObject } from './dispose';
import { sceneKey } from './scene-key';
it('a ray passes through the real slab void while the gallery floor remains solid', () => {
  const f = referenceVilla('Test');
  const room = f.elements.find((e) => e.id === 'FG');
  if (!room) throw new Error('Gallery missing');
  const slab = slabMesh(room, f.elements, false, f.building);
  expect(hit(slab, 2, 2)).toHaveLength(0);
  expect(hit(slab, 0.2, 0.2).length).toBeGreaterThan(0);
  const filled = slabMesh(
    room,
    f.elements.filter((e) => e.kind !== 'void'),
    false,
    f.building,
  );
  expect(hit(filled, 2, 2).length).toBeGreaterThan(0);
  disposeObject(slab);
  disposeObject(filled);
});
function hit(slab: Mesh, x: number, y: number): unknown[] {
  slab.updateMatrixWorld(true);
  return new Raycaster(new Vector3(x, 5, y), new Vector3(0, -1, 0)).intersectObject(slab);
}
it('void edits dirty their host slab without invalidating unrelated room groups', () => {
  const f = referenceVilla('Test');
  const state = {
    elements: f.elements,
    selected: '',
    revision: 1,
    readOnly: false,
    mode: 'orbit' as const,
    dark: false,
    textureRepeat: 1,
    building: f.building,
  };
  const host = f.elements.find((e) => e.id === 'FG');
  const unrelated = f.elements.find((e) => e.id === 'FM');
  if (!host || !unrelated) throw new Error('Rooms missing');
  const changed = { ...state, elements: f.elements.map(moveVoid) };
  expect(sceneKey(host, state)).not.toBe(sceneKey(host, changed));
  expect(sceneKey(unrelated, state)).toBe(sceneKey(unrelated, changed));
});
function moveVoid(e: ModelElement): ModelElement {
  return e.kind === 'void' ? { ...e, width: e.width - 0.1 } : e;
}
