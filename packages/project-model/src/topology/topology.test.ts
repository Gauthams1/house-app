import { expect, it } from 'vitest';
import { applyBuildingCommand as apply } from '../building/building-commands';
import { parseProject, projectFileSchema } from '../project-file';
import { explicitWallParts } from './parts';
import { topologyFixture } from './fixture.test-support';
import type { ModelElement } from '../element-schema';
import type { ProjectFile } from '../project-file';
function wall(file: ProjectFile): ModelElement {
  const id = file.elements.find((e) => e.id === 'A')?.wallBindings?.east;
  const e = file.elements.find((e) => e.id === id);
  if (!e) throw new Error('Missing shared wall');
  return e;
}
it('migrates stable shared walls, preserves openings, and roundtrips without changing legacy source', () => {
  const source = topologyFixture();
  const a = apply(source, { type: 'topology-migrate' });
  expect(a.elements.filter((e) => e.architecture?.type === 'wall')).toHaveLength(7);
  expect(a.elements.find((e) => e.id === 'B')?.wallBindings?.west).toBe(wall(a).id);
  expect(a.elements.find((e) => e.id === 'D')).toMatchObject({
    x: 7,
    y: 4,
    opening: { hostWallId: wall(a).id },
  });
  expect(parseProject(JSON.stringify(a))).toEqual(a);
  expect(source.elements).toHaveLength(4);
  expect(
    explicitWallParts(wall(a), a.elements).reduce(
      (sum, p) => sum + p.length * p.height,
      0,
    ),
  ).toBeCloseTo(6 * 2.8 - 0.9 * 2.1);
});
it('moves junctions, both spaces and openings atomically while stable IDs survive', () => {
  const a = apply(topologyFixture(), { type: 'topology-migrate' });
  const b = apply(a, { type: 'element', element: { ...wall(a), x: 8 } });
  expect(b.elements.find((e) => e.id === 'A')).toMatchObject({ x: 3, width: 5 });
  expect(b.elements.find((e) => e.id === 'B')).toMatchObject({ x: 8, width: 3 });
  expect(b.elements.find((e) => e.id === 'D')).toMatchObject({ x: 8, y: 4 });
  expect(wall(b).id).toBe(wall(a).id);
  expect(a.elements.find((e) => e.id === 'A')?.width).toBe(4);
});
it('rejects collapse, partial collinear migration and dependent deletion without modifying the original', () => {
  const a = apply(topologyFixture(), { type: 'topology-migrate' });
  expect(() => apply(a, { type: 'element', element: { ...wall(a), x: 12 } })).toThrow();
  expect(() => apply(a, { type: 'delete-element', id: wall(a).id })).toThrow('required');
  const source = topologyFixture();
  required(source, 'B').depth = 5;
  expect(() => apply(source, { type: 'topology-migrate' })).toThrow('topology');
  expect(a.elements.find((e) => e.id === 'A')?.width).toBe(4);
});
it('remaps boundaries and opening hosts when copying a level and rejects stale caches', () => {
  const a = apply(topologyFixture(), { type: 'topology-migrate' });
  const b = apply(a, { type: 'level-copy', id: 'G' });
  expect(projectFileSchema.safeParse(b).success).toBe(true);
  const copy = b.elements.find((e) => e.kind === 'door' && e.levelId !== 'G');
  expect(copy?.opening?.hostWallId).not.toBe(wall(a).id);
  const bad = structuredClone(a);
  const opening = required(bad, 'D').opening;
  if (opening) opening.hostWallId = undefined;
  expect(projectFileSchema.safeParse(bad).success).toBe(false);
});
it('new openings bind to stable walls and duplicate migration is rejected', () => {
  const a = apply(topologyFixture(), { type: 'topology-migrate' });
  const b = apply(a, { type: 'window', roomId: 'B', wall: 'south' });
  expect(b.elements.at(-1)?.opening?.hostWallId).toBe(
    b.elements.find((e) => e.id === 'B')?.wallBindings?.south,
  );
  expect(() => apply(a, { type: 'topology-migrate' })).toThrow('already exists');
});

function required(file: ProjectFile, id: string): ModelElement {
  const e = file.elements.find((e) => e.id === id);
  if (!e) throw new Error('Fixture element missing');
  return e;
}

it('keeps new floors and rooms in explicit mode instead of mixing inferred wall ownership', () => {
  const a = apply(topologyFixture(), { type: 'topology-migrate' });
  const b = apply(a, { type: 'level-add', kind: 'upper' });
  const level = b.building?.levels.find((l) => l.kind === 'upper');
  if (!level) throw new Error('Missing upper floor');
  const c = apply(b, { type: 'room', levelId: level.id });
  const room = c.elements.find((e) => e.kind === 'room' && e.levelId === level.id);
  expect(Object.keys(room?.wallBindings ?? {})).toHaveLength(4);
  expect(
    c.elements.filter((e) => e.architecture?.type === 'wall' && e.levelId === level.id),
  ).toHaveLength(4);
  expect(parseProject(JSON.stringify(c))).toEqual(c);
});
