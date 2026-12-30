import { expect, it } from 'vitest';
import { deviceSaving, failureText, fileFailure, fileSaving, problemOf } from './saving';
const file = { name: 'Villa.house', path: '/Users/me/Villa.house', digest: 'a' };
const invoke = (text: string): Error =>
  new Error(`Error invoking remote method 'house:file-save': Error: ${text}`);
it('writes a file by itself until that is turned off or fails', () => {
  const facts = { file, dirty: true, autosave: true, failed: false };
  expect(fileSaving(facts)).toBe('saving');
  expect(fileSaving({ ...facts, dirty: false, failed: true })).toBe('saved');
  expect(fileSaving({ ...facts, failed: true })).toBe('unsaved');
  expect(fileSaving({ ...facts, autosave: false })).toBe('unsaved');
});
it('never writes to a file of another kind without asking', () => {
  const legacy = { ...file, path: '/Users/me/Villa.json' };
  const facts = { file: legacy, dirty: true, autosave: true, failed: false };
  expect(fileSaving(facts)).toBe('unsaved');
});
it('says saved for a project without a file only when this device keeps it', () => {
  const facts = { keeps: true, autosave: true, pending: false, failed: false };
  expect(deviceSaving(facts)).toBe('saved');
  expect(deviceSaving({ ...facts, autosave: false, pending: true })).toBe('unsaved');
  expect(deviceSaving({ ...facts, autosave: false })).toBe('saved');
  expect(deviceSaving({ ...facts, failed: true })).toBe('unsaved');
  expect(deviceSaving({ ...facts, keeps: false })).toBe('unsaved');
});
it('tells a file that someone else changed from one that cannot be written', () => {
  expect(problemOf(invoke('Villa.house was changed outside Home.'))).toBe('changed');
  expect(problemOf(invoke('EACCES: permission denied'))).toBe('write');
  expect(problemOf('?')).toBe('write');
});
it('shows reasons written for people and replaces technical ones', () => {
  const newer =
    'This project was saved by a newer version of Home. Update Home to open it.';
  expect(failureText('open', invoke(newer))).toBe(newer);
  expect(failureText('open', invoke('[{"code":"invalid_type"}]'))).toBe(
    "This file can't be read as a Home project.",
  );
  expect(failureText('export', invoke('EROFS'))).toMatch(/^Home can't write a copy/);
});
it('says that autosave has stopped only when it was on', () => {
  const problem = { projectId: 'p1', kind: 'changed' } as const;
  const title = (autosave: boolean): string =>
    fileFailure(problem, { file, autosave }).title;
  expect([title(true), title(false)]).toEqual(['Autosave has stopped.', 'Not saved.']);
});
