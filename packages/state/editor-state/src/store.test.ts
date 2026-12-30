import { describe, expect, it } from 'vitest';
import { createEditorStore, dimensionsChanged, themeChanged } from './index';

describe('editor store', (): void => {
  it('isolates stores and keeps normalized project entities', (): void => {
    const first = createEditorStore();
    const second = createEditorStore();
    first.dispatch(themeChanged('dark'));
    expect(first.getState().ui.theme).toBe('dark');
    expect(second.getState().ui.theme).toBe('system');
    expect(first.getState().project.ids).toEqual(['R01']);
  });
  it('hides the dimensions of the plan and leaves the house alone', (): void => {
    const store = createEditorStore();
    const { workspace, preferences } = store.getState();
    store.dispatch(dimensionsChanged(false));
    expect(store.getState().ui.showDimensions).toBe(false);
    expect(store.getState().workspace).toBe(workspace);
    expect(store.getState().preferences).toBe(preferences);
  });
});
