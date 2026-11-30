import { describe, expect, it } from 'vitest';
import { defaultLayout } from './default-layout';
import { parseLayout } from './layout-storage';
import { layoutReducer } from './layout-reducer';
import type { PanelDefinition } from '../contracts/panels';
const panels: PanelDefinition[] = [
  { id: 'model', title: 'Model', icon: 'model', side: 'left', initiallyOpen: true },
  { id: 'assets', title: 'Assets', icon: 'assets', side: 'left' },
  {
    id: 'properties',
    title: 'Properties',
    icon: 'properties',
    side: 'right',
    initiallyOpen: true,
  },
];
describe('isolated panel layout', () => {
  it('swaps and collapses one edge without changing the other or mutating its input', () => {
    const original = defaultLayout(panels);
    const swapped = layoutReducer(original, { type: 'toggle', id: 'assets' });
    const collapsed = layoutReducer(swapped, { type: 'toggle', id: 'assets' });
    expect(original.left).toBe('model');
    expect(swapped.left).toBe('assets');
    expect(collapsed.left).toBeNull();
    expect(collapsed.right).toBe('properties');
  });
  it('moves stable identity to another rail and keeps displaced panels registered', () => {
    const moved = layoutReducer(defaultLayout(panels), {
      type: 'move',
      id: 'properties',
      side: 'left',
    });
    expect(moved.left).toBe('properties');
    expect(moved.right).toBeNull();
    expect(moved.placement['properties']).toBe('left');
    expect(moved.placement['model']).toBe('left');
    expect(parseLayout(JSON.stringify(moved), panels)).toEqual(moved);
  });
  it('rejects obsolete versions and invalid or inconsistent panel identities', () => {
    const initial = defaultLayout(panels);
    const invalid = [
      null,
      '{broken',
      JSON.stringify({ ...initial, version: 2 }),
      JSON.stringify({ ...initial, left: 'unknown' }),
      JSON.stringify({ ...initial, right: 'model' }),
      JSON.stringify({ ...initial, widths: { left: null, right: 300 } }),
      JSON.stringify({ ...initial, placement: { ...initial.placement, extra: 'left' } }),
    ];
    for (const raw of invalid) expect(parseLayout(raw, panels)).toEqual(initial);
  });
  it('ignores unregistered toggles and bounds resize requests', () => {
    const initial = defaultLayout(panels);
    expect(layoutReducer(initial, { type: 'open', id: 'missing' })).toBe(initial);
    expect(
      layoutReducer(initial, { type: 'resize', side: 'right', width: 999 }).widths.right,
    ).toBe(400);
    expect(
      layoutReducer(initial, { type: 'resize', side: 'left', width: 1 }).widths.left,
    ).toBe(220);
  });
});
