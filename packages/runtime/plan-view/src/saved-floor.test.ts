import { expect, it } from 'vitest';
import { referenceVilla } from '@house/project-model';
import { savedFloor } from './saved-floor';
const file = referenceVilla('Villa');
const rooms = file.elements.filter((e) => e.kind === 'room' && e.levelId === 'G');

it('shows a saved project as the ground floor of its house alone', () => {
  const shown = savedFloor(file);
  expect(shown).toEqual(expect.arrayContaining(rooms));
  expect(shown.every((e) => (e.levelId ?? 'G') === 'G')).toBe(true);
  const types = shown.map((e) => e.architecture?.type);
  for (const garden of ['planting', 'lawn', 'path', 'boundary', 'canopy'])
    expect(types).not.toContain(garden);
});
it('keeps everything while a project has no rooms yet', () => {
  const plot = file.elements.filter((e) => e.architecture?.type === 'planting');
  expect(plot.length).toBeGreaterThan(0);
  expect(savedFloor({ ...file, elements: plot })).toEqual(plot);
});
