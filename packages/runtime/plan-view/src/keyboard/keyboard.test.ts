import { expect, it } from 'vitest';
import { defaultPreferences, referenceVilla } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { elementLabel } from './element-label';
import { elementAfter, elementOrder } from './element-order';
import { planKey } from './plan-keys';
const elements = referenceVilla('Villa').elements.filter(
  (e) => (e.levelId ?? 'G') === 'G',
);
const get = (id: string): Element => {
  const e = elements.find((o) => o.id === id);
  if (!e) throw new Error(`No element ${id}`);
  return e;
};
const press = (key: string, ...held: string[]): ReturnType<typeof planKey> =>
  planKey({
    key,
    metaKey: held.includes('⌘'),
    ctrlKey: held.includes('⌃'),
    altKey: held.includes('⌥'),
    shiftKey: held.includes('⇧'),
  });

it('goes through every element once, room by room from the top left', () => {
  const ids = elementOrder(elements).map((e) => e.id);
  expect(new Set(ids).size).toBe(elements.length);
  expect(ids.slice(0, 6)).toEqual([
    'G2',
    'D4',
    'D3',
    'window-G2-west',
    'window-G2-north',
    'I5',
  ]);
  const rooms = elementOrder(elements)
    .filter((e) => e.kind === 'room')
    .map((e) => e.id);
  expect(rooms.slice(0, 7)).toEqual(['G2', 'GL', 'G1', 'GB', 'GP', 'GE', 'GU']);
});
it('comes to the garden after the last room', () => {
  const order = elementOrder(elements).map((e) => e.id);
  expect(order.indexOf('S20')).toBeGreaterThan(order.indexOf('ST-GF'));
});
it('starts at either end, goes on from an element and stops at the last one', () => {
  const [first, second] = elementOrder(elements);
  const last = elementOrder(elements).at(-1);
  expect(elementAfter(elements, undefined, 'next')).toBe(first);
  expect(elementAfter(elements, undefined, 'previous')).toBe(last);
  expect(elementAfter(elements, first, 'next')).toBe(second);
  expect(elementAfter(elements, second, 'previous')).toBe(first);
  expect(elementAfter(elements, last, 'next')).toBe(last);
  expect(elementAfter(elements, second, 'first')).toBe(first);
  expect(elementAfter([], undefined, 'next')).toBeUndefined();
});
it('tells people who hear the drawing the name, the kind and the measures', () => {
  const label = (id: string): string => elementLabel(get(id), defaultPreferences);
  expect(label('G2')).toBe('Bedroom 2, room, 4.40 × 4.80 m');
  expect(label('D4')).toBe('Bedroom 2 to Double-height family living, door, 0.90 m wide');
  expect(label('I5')).toBe('Bedroom 2 bed, furniture, 1.80 × 2.10 m');
  expect(label('A2')).toMatch(/, canopy, 17\.20 × 3\.40 m$/);
  const inMillimetres = { ...defaultPreferences, units: 'mm' as const };
  expect(elementLabel(get('D4'), inMillimetres)).toMatch(/, door, 900 mm wide$/);
});
it('goes on with the arrows, and moves the element with ⌘ and the arrows', () => {
  expect(press('ArrowRight')).toEqual({ does: 'go', to: 'next' });
  expect(press('ArrowUp')).toEqual({ does: 'go', to: 'previous' });
  expect(press('ArrowRight', '⌘')).toEqual({ does: 'nudge', by: { x: 0.1, y: 0 } });
  expect(press('ArrowUp', '⌃', '⇧')).toEqual({ does: 'nudge', by: { x: 0, y: -1 } });
});
it('leaves keys with ⌘ and ⌥ to others, but always hears Escape', () => {
  for (const key of ['r', 'z', 'Enter', 'Backspace', 'Home'])
    expect(press(key, '⌘')).toBeUndefined();
  expect(press('ArrowRight', '⌥')).toBeUndefined();
  expect(press('x')).toBeUndefined();
  for (const held of [[], ['⌘'], ['⌥', '⌘']])
    expect(press('Escape', ...held)).toEqual({ does: 'cancel' });
});
it('opens the menu with its key and with ⇧F10, not with F10', () => {
  expect(press('ContextMenu')).toEqual({ does: 'menu' });
  expect(press('F10', '⇧')).toEqual({ does: 'menu' });
  expect(press('F10')).toBeUndefined();
});
