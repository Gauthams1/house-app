import { expect, it } from 'vitest';
import { commandAction, waysOf } from './shortcuts';
const keys = { undoKey: 'z', redoKey: 'r', assetKey: 'a' } as const;
it('names what already uses a key together with ⌘', () => {
  expect(commandAction('Z', keys)).toBe('Undo');
  expect(commandAction(']', keys)).toBe('Floor above');
  expect(commandAction('s', keys)).toBe('Save');
  expect(commandAction('q', keys)).toBeUndefined();
});
it('takes a list of keys apart', () => {
  expect(waysOf('Right-click, Shift+F10')).toEqual(['Right-click', 'Shift+F10']);
  expect(waysOf('⌘Z')).toEqual(['⌘Z']);
});
