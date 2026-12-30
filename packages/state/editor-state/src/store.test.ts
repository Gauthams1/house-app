import { describe, expect, it } from 'vitest';
import { createEditorStore, planTextChanged, themeChanged } from './index';

describe('editor store', (): void => {
  it('isolates stores and keeps normalized project entities', (): void => {
    const first = createEditorStore();
    const second = createEditorStore();
    first.dispatch(themeChanged('dark'));
    expect(first.getState().ui.theme).toBe('dark');
    expect(second.getState().ui.theme).toBe('system');
    expect(first.getState().project.ids).toEqual(['R01']);
  });
  it('switches the names and the dimensions on the plan, and leaves the house alone', (): void => {
    const store = createEditorStore();
    const { workspace, preferences } = store.getState();
    expect(store.getState().ui.planText).toEqual({ names: true, dimensions: true });
    store.dispatch(planTextChanged({ names: false }));
    expect(store.getState().ui.planText).toEqual({ names: false, dimensions: true });
    expect(store.getState().workspace).toBe(workspace);
    expect(store.getState().preferences).toBe(preferences);
  });
});
