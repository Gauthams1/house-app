import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { layoutStorageKey } from './layout-storage';
import { LayoutStore } from './LayoutStore';
import { defaultLayout } from './tray-layout';
import { panels } from './tray.test-support';
const kept = new Map<string, string>();
const open = (narrow = false): LayoutStore => new LayoutStore(panels, () => narrow);
beforeEach(() => {
  kept.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string): string | null => kept.get(key) ?? null,
    setItem: (key: string, value: string): void => {
      kept.set(key, value);
    },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});
it('finds the trays next time as they were left', () => {
  const store = open();
  store.dispatch({ type: 'move', id: 'model', side: 'right' });
  store.dispatch({ type: 'resize', side: 'left', width: 350 });
  store.dispatch({ type: 'float', side: 'right' });
  expect(open().get().layout).toEqual(store.get().layout);
  expect(open().get().layout.left.width).toBe(350);
});
it('starts with the usual trays when what was kept is older, damaged or incomplete', () => {
  const usual = defaultLayout(panels);
  const older = {
    version: 1,
    left: 'model',
    right: null,
    widths: { left: 272, right: 304 },
    pinned: { left: true, right: false },
    placement: { model: 'left' },
  };
  const unusable = [
    '{broken',
    'null',
    JSON.stringify(older),
    JSON.stringify({ ...usual, version: 3 }),
    JSON.stringify({ ...usual, open: 'top' }),
    JSON.stringify({ ...usual, left: { ...usual.left, tabs: ['model', 'build'] } }),
    JSON.stringify({ ...usual, left: { ...usual.left, active: 'issues' } }),
    JSON.stringify({ ...usual, left: { ...usual.left, width: 40 } }),
    JSON.stringify({ ...usual, right: { ...usual.right, tabs: [], active: '' } }),
  ];
  for (const raw of unusable) {
    kept.set(layoutStorageKey, raw);
    expect(open().get().layout, raw).toEqual(usual);
  }
});
it('goes on working, and says so, when nothing can be kept on this device', () => {
  const blocked = (): never => {
    throw new Error('blocked');
  };
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked });
  const store = open();
  expect(store.get().layout).toEqual(defaultLayout(panels));
  store.dispatch({ type: 'open', id: 'build' });
  expect(store.get().layout.left.active).toBe('build');
  expect(store.get().message).toContain("can't be kept");
});
it('leaves full canvas for whoever needs a tray, but not for a new selection', () => {
  const store = open();
  const seen = vi.fn();
  store.subscribe(seen);
  store.toggleFocus();
  store.dispatch({ type: 'follow', id: 'properties' });
  expect(store.get().focused).toBe(true);
  store.dispatch({ type: 'open', id: 'properties' });
  expect(store.get().focused).toBe(false);
  expect(seen).toHaveBeenCalledTimes(3);
});
it('puts the usual trays back on request', () => {
  const store = open();
  store.dispatch({ type: 'move', id: 'issues', side: 'left' });
  store.dispatch({ type: 'hide', side: 'right' });
  store.dispatch({ type: 'reset' });
  expect(store.get().layout).toEqual(defaultLayout(panels));
});
describe('a guest', () => {
  const settings = 'Render settings';
  it('leaves the trays as they are, also for next time', () => {
    const store = open();
    store.dispatch({ type: 'hide', side: 'right' });
    const before = store.get().layout;
    store.setGuest(settings);
    expect(store.get()).toMatchObject({ guest: settings, layout: before });
    store.dispatch({ type: 'resize', side: 'right', width: 320 });
    store.setGuest('');
    expect(store.get().layout.right).toEqual({ ...before.right, width: 320 });
    expect(open().get()).toMatchObject({ guest: '', layout: store.get().layout });
  });
  it('stays for a new selection and for the other tray', () => {
    const store = open();
    store.setGuest(settings);
    store.dispatch({ type: 'follow', id: 'properties' });
    store.dispatch({ type: 'open', id: 'assets' });
    expect(store.get().guest).toBe(settings);
  });
  it('goes when somebody needs its tray', () => {
    for (const action of [
      { type: 'open', id: 'issues' },
      { type: 'hide', side: 'right' },
      { type: 'reset' },
    ] as const) {
      const store = open();
      store.setGuest(settings);
      store.dispatch(action);
      expect(store.get().guest, action.type).toBe('');
    }
  });
  it('gives way to any tray in a narrow window, and to the panel it stood on', () => {
    const store = open(true);
    store.dispatch({ type: 'open', id: 'properties' });
    store.setGuest(settings);
    store.dispatch({ type: 'toggle', id: 'properties' });
    expect(store.get()).toMatchObject({ guest: '', layout: { open: 'right' } });
    store.setGuest(settings);
    store.dispatch({ type: 'toggle', id: 'build' });
    expect(store.get()).toMatchObject({ guest: '', layout: { open: 'left' } });
  });
  it('stays in full canvas while its width changes', () => {
    const store = open();
    store.toggleFocus();
    store.setGuest(settings);
    store.dispatch({ type: 'resize', side: 'right', width: 300 });
    expect(store.get()).toMatchObject({ focused: true, guest: settings });
  });
});
