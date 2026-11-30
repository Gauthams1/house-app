import { afterEach, expect, it, vi } from 'vitest';
import { readLayout, saveLayout, layoutStorageKey } from './layout-storage';
import { defaultLayout } from './default-layout';
import { layoutReducer } from './layout-reducer';
import type { PanelDefinition } from '../contracts/panels';
const panels: PanelDefinition[] = [
  { id: 'model', title: 'Model', icon: 'model', side: 'left', initiallyOpen: true },
];
afterEach(() => {
  vi.unstubAllGlobals();
});
it('keeps a usable layout when preference storage is unavailable', () => {
  vi.stubGlobal('localStorage', {
    getItem: (): never => {
      throw new Error('blocked');
    },
    setItem: (): never => {
      throw new Error('quota');
    },
  });
  expect(readLayout(panels)).toEqual(defaultLayout(panels));
  expect(saveLayout(defaultLayout(panels))).toContain('could not be saved');
});
it('round trips layout using only its own versioned preference key', () => {
  const entries = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string): string | null => entries.get(key) ?? null,
    setItem: (key: string, value: string): void => {
      entries.set(key, value);
    },
  });
  const moved = layoutReducer(defaultLayout(panels), {
    type: 'move',
    id: 'model',
    side: 'right',
  });
  expect(saveLayout(moved)).toBe('');
  expect(readLayout(panels)).toEqual(moved);
  expect([...entries.keys()]).toEqual([layoutStorageKey]);
});
