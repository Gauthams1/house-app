import { describe, expect, it } from 'vitest';
import { createEditorStore, themeChanged } from './index';

describe('editor store', (): void => {
  it('isolates stores and keeps normalized project entities', (): void => {
    const first = createEditorStore();
    const second = createEditorStore();
    first.dispatch(themeChanged('dark'));
    expect(first.getState().ui.theme).toBe('dark');
    expect(second.getState().ui.theme).toBe('system');
    expect(first.getState().project.ids).toEqual(['R01']);
  });
});
