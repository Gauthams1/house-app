import { expect, it } from 'vitest';
import { referenceVilla } from '@house/project-model';
import { afterUse, noneWrong } from './wrong-values';
const door = referenceVilla('Villa').elements.find((e) => e.id === 'D4');
const wide = afterUse(noneWrong, door, 'width', 'Too wide.');
it('keeps every wrong value of an element, the latest last', () => {
  const both = afterUse(wide, door, 'offset', 'Too far.');
  expect(both.problems.map((p) => p.key)).toEqual(['width', 'offset']);
  const again = afterUse(both, door, 'width', 'Too narrow.');
  expect(again.problems).toEqual([
    { key: 'offset', reason: 'Too far.' },
    { key: 'width', reason: 'Too narrow.' },
  ]);
});
it('forgets a value that is put right, and leaves the others alone', () => {
  expect(afterUse(wide, door, 'width', undefined).problems).toEqual([]);
  expect(afterUse(wide, door, 'remaining', undefined)).toBe(wide);
});
it('starts again when the element has changed since', () => {
  const moved = door && { ...door, width: 1 };
  expect(afterUse(wide, moved, 'offset', 'Too far.')).toEqual({
    of: moved,
    problems: [{ key: 'offset', reason: 'Too far.' }],
  });
});
