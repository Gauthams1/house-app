import { afterEach, expect, it, vi } from 'vitest';
import { defaultPreferences } from '@house/editor-state';
import { gestureGroups } from './gestures';
import { isFreeKey, shortcutOf } from './shortcuts';
const none = { metaKey: false, ctrlKey: false, shiftKey: false };
afterEach(() => {
  vi.unstubAllGlobals();
});
it('writes a key the way the lists of shortcuts do', () => {
  const press = (key: string, more = {}): string => shortcutOf({ key, ...none, ...more });
  expect(press('P')).toBe('p');
  // Shift is part of the question mark, so it is not named again.
  expect(press('?', { shiftKey: true })).toBe('?');
  expect(press('z', { metaKey: true })).toBe('⌘z');
  expect(press('Z', { metaKey: true, shiftKey: true })).toBe('⇧⌘z');
  expect(press('y', { ctrlKey: true })).toBe('⌘y');
});
it('leaves keys to fields, to what lies on top and to whoever took them first', () => {
  class Place {
    readonly inside: boolean;
    constructor(inside: boolean) {
      this.inside = inside;
    }
    closest(): Place | null {
      return this.inside ? this : null;
    }
  }
  vi.stubGlobal('HTMLElement', Place);
  const event = (more: object): KeyboardEvent =>
    ({
      defaultPrevented: false,
      altKey: false,
      target: new Place(false),
      ...more,
    }) as never;
  expect(isFreeKey(event({}))).toBe(true);
  expect(isFreeKey(event({ target: new Place(true) }))).toBe(false);
  expect(isFreeKey(event({ defaultPrevented: true }))).toBe(false);
  // ⌥ with a letter writes a sign.
  expect(isFreeKey(event({ altKey: true }))).toBe(false);
});
it('lists the keys that were chosen in Settings', () => {
  const keys = {
    ...defaultPreferences,
    undoKey: 'u',
    redoKey: 'r',
    assetKey: 'a',
  } as const;
  const all = new Map(gestureGroups(keys).flatMap((group) => group.gestures));
  const named = ['Undo', 'Redo', 'Show or hide library'];
  expect(named.map((what) => all.get(what))).toEqual(['⌘U', '⌘R', '⌘A']);
});
it('lists the keys of the menu only where there is one', () => {
  const keys = (): string[] =>
    gestureGroups(defaultPreferences)
      .flatMap((group) => group.gestures)
      .map(([, how]) => how);
  expect(keys()).toContain('⌘O');
  expect(keys()).not.toContain('⌘N');
  vi.stubGlobal('houseDesktop', {});
  expect(keys()).toEqual(expect.arrayContaining(['⌘N', '⌘O', '⌘,']));
});
