import { expect, it } from 'vitest';
import { batches, runRecipe } from './run-recipe';

const room = {
  name: 'Studio',
  x: 3,
  y: 3,
  width: 6,
  depth: 5,
  rotation: 0,
  material: 'MAT-001',
};
const slab = {
  id: 'TERRACE',
  name: 'Terrace',
  kind: 'component',
  levelId: 'G',
  x: 3,
  y: 8.5,
  width: 6,
  depth: 2,
  rotation: 0,
  material: 'stone',
  architecture: { type: 'slab', offset: 0, anchor: 'building' },
} as const;
const recipe = (ops: unknown[]): unknown => ({
  version: 1,
  name: 'Fixture',
  start: 'blank',
  steps: [{ id: 'one', label: 'One', ops }],
});
const placeRoom = {
  op: 'place',
  ref: 'studio',
  command: { type: 'room', levelId: 'G' },
  set: room,
};
const placeWindow = {
  op: 'place',
  ref: 'w1',
  command: { type: 'window', roomId: 'studio', wall: 'north' },
  set: { name: 'Studio window' },
};

it('places then edits a room, as a person does, and records both commands', () => {
  const result = runRecipe(recipe([placeRoom]));
  const [created] = result.file.elements;
  expect(created).toMatchObject({ kind: 'room', name: 'Studio', width: 6 });
  expect(result.commands.map((c): string => c.type)).toEqual(['room', 'element']);
  expect(result.refs['studio']).toBe(created?.id);
});
it('resolves local refs to generated ids when hosting a window', () => {
  const result = runRecipe(recipe([placeRoom, placeWindow]));
  const window = result.file.elements.find((e): boolean => e.kind === 'window');
  expect(window?.opening?.roomId).toBe(result.refs['studio']);
  expect(window?.name).toBe('Studio window');
});
it('inserts an architectural component with an explicit id', () => {
  const result = runRecipe(recipe([{ op: 'insert', element: slab }]));
  expect(result.file.elements.map((e): string => e.id)).toEqual(['TERRACE']);
  expect(result.steps).toEqual([{ id: 'one', label: 'One', commands: 1, elements: 1 }]);
});
it('replays to the same document from the recorded commands', () => {
  const first = runRecipe(recipe([placeRoom, placeWindow]));
  const raw = first.commands.map((command): unknown => ({ op: 'command', command }));
  const second = runRecipe(recipe(raw));
  expect(second.file).toEqual(first.file);
});
it('names the step and op when a command fails', () => {
  const edit = { op: 'command', command: { type: 'element', element: slab } };
  expect(() => runRecipe(recipe([edit]))).toThrow(
    'Step one, op 1: Element no longer exists.',
  );
});
it('rejects a recipe that does not match the schema', () => {
  expect(() => runRecipe({ version: 1, name: 'x', start: 'blank', steps: [] })).toThrow();
});
it('splits commands into client-sized batches', () => {
  const commands = Array.from({ length: 5 }, (): { type: 'rotate' } => ({
    type: 'rotate',
  }));
  expect(batches(commands, 2).map((b): number => b.length)).toEqual([2, 2, 1]);
  expect(() => batches(commands, 101)).toThrow('Batch size');
});
