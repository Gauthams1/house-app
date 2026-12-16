import { expect, it, vi } from 'vitest';
import { AppSessionStore } from './app-session';
import { Observable } from './observable';

it('notifies subscribers once per change and stops after unsubscribe', () => {
  const store = new Observable(1);
  const listener = vi.fn();
  const unsubscribe = store.subscribe(listener);
  expect(store.set(2)).toBe(true);
  expect(listener).toHaveBeenCalledTimes(1);
  unsubscribe();
  store.set(3);
  expect(listener).toHaveBeenCalledTimes(1);
  expect(store.get()).toBe(3);
});

it('does not notify for equal values and keeps the snapshot reference', () => {
  const first = { n: 1 };
  const store = new Observable(first, (a, b) => a.n === b.n);
  const listener = vi.fn();
  store.subscribe(listener);
  expect(store.set({ n: 1 })).toBe(false);
  expect(store.get()).toBe(first);
  expect(listener).not.toHaveBeenCalled();
  expect(store.update((current) => ({ n: current.n + 1 }))).toBe(true);
  expect(store.get()).not.toBe(first);
  expect(listener).toHaveBeenCalledTimes(1);
});

it('defaults to identity equality and registers a listener once', () => {
  const store = new Observable({ n: 1 });
  const listener = vi.fn();
  store.subscribe(listener);
  store.subscribe(listener);
  store.set({ n: 1 });
  expect(listener).toHaveBeenCalledTimes(1);
});

it('reset swaps the value silently and get/subscribe work unbound', () => {
  const store = new Observable('a');
  const { get, subscribe } = store;
  const listener = vi.fn();
  subscribe(listener);
  store.reset('b');
  expect(get()).toBe('b');
  expect(listener).not.toHaveBeenCalled();
});

it('keeps independent instances isolated', () => {
  const a = new Observable(0);
  const b = new Observable(0);
  const listenerA = vi.fn();
  const listenerB = vi.fn();
  a.subscribe(listenerA);
  b.subscribe(listenerB);
  a.set(1);
  expect([a.get(), b.get()]).toEqual([1, 0]);
  expect([listenerA.mock.calls.length, listenerB.mock.calls.length]).toEqual([1, 0]);
});

it('compares app sessions structurally', () => {
  const store = new AppSessionStore();
  const before = store.get();
  const listener = vi.fn();
  store.subscribe(listener);
  store.change({ page: 'home' });
  expect(store.get()).toBe(before);
  expect(listener).not.toHaveBeenCalled();
  store.change({ page: 'design', selected: 'wall-1' });
  expect(store.get()).toMatchObject({ page: 'design', selected: 'wall-1' });
  expect(listener).toHaveBeenCalledTimes(1);
});

it('isolates app session instances', () => {
  const one = new AppSessionStore();
  const two = new AppSessionStore();
  one.change({ page: 'design' });
  expect(two.get().page).toBe('home');
});
