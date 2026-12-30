import { expect, it } from 'vitest';
import { commandAction, gestureGroups } from './shortcuts';
const keys = { undoKey: 'z', redoKey: 'r', assetKey: 'a' } as const;
it('shows the keys that were chosen', () => {
  const [editing] = gestureGroups(keys);
  expect(editing?.gestures).toContainEqual(['Redo', '⌘R']);
  expect(editing?.gestures).toContainEqual(['Show or hide library', '⌘A']);
});
it('names what already uses a key together with ⌘', () => {
  expect(commandAction('Z', keys)).toBe('Undo');
  expect(commandAction(']', keys)).toBe('Previous / next floor');
  expect(commandAction('s', keys)).toBe('Save');
  expect(commandAction('q', keys)).toBeUndefined();
});
