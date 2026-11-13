import { expect, it } from 'vitest';
import { judgeDraft, rejectionText, staleText } from './staged-field-key';
it('rejects empty, whitespace-only and unreadable drafts with a reason', (): void => {
  expect(judgeDraft('', '1.5', false)).toEqual({
    kind: 'rejected',
    reason: 'Enter a number.',
  });
  expect(judgeDraft('   ', '1.5', false)).toEqual({
    kind: 'rejected',
    reason: 'Enter a number.',
  });
  expect(judgeDraft('', '1.5', true)).toEqual({
    kind: 'rejected',
    reason: 'Enter a valid number.',
  });
  expect(judgeDraft('abc', '1.5', false)).toEqual({
    kind: 'rejected',
    reason: 'Enter a valid number.',
  });
  expect(judgeDraft('Infinity', '1.5', false)).toEqual({
    kind: 'rejected',
    reason: 'Enter a valid number.',
  });
});
it('treats text that equals the committed number as unchanged', (): void => {
  expect(judgeDraft('1.5', '1.5', false)).toEqual({ kind: 'unchanged' });
  expect(judgeDraft('1.50', '1.5', false)).toEqual({ kind: 'unchanged' });
  expect(judgeDraft('0', '0.00', false)).toEqual({ kind: 'unchanged' });
});
it('commits only a finite number that differs from the committed value', (): void => {
  expect(judgeDraft('2', '1.5', false)).toEqual({ kind: 'commit', value: 2 });
  expect(judgeDraft('-0.25', '1.5', false)).toEqual({ kind: 'commit', value: -0.25 });
});
it('words rejected and stale messages around the field label', (): void => {
  expect(rejectionText('Plot width (m)', 'Enter a number.')).toBe(
    'Plot width (m) was not changed. Enter a number.',
  );
  expect(staleText('Width (m)', '4.00')).toBe(
    'Width (m) changed to 4.00 while you were editing. Your entry was not applied.',
  );
});
