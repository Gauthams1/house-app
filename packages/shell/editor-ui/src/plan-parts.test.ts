import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  dimensionsChanged,
  gridChanged,
  preferencesChanged,
  projectFileOpened,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { useVisibleWorkspace } from '@house/editor-react';
import { planBounds, PlanDrawing, PlanSnapshot } from '@house/plan-view';
import { referenceVilla } from '@house/project-model';
import { MemoryStorage } from './projects/storage-fixture';
import { createRendererStore } from './rendererStore';
beforeEach(() => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
});
afterEach(() => {
  vi.unstubAllGlobals();
});
function Plan(): ReactElement {
  const { elements } = useVisibleWorkspace();
  const size = { width: 864, height: 816 };
  const view = { size, frame: planBounds(elements), zoom: 1, pan: { x: 0, y: 0 } };
  return createElement(PlanDrawing, { elements, selected: '', view });
}
function draw(store: EditorStore, drawing: () => ReactElement): string {
  const children = createElement(drawing);
  return renderToStaticMarkup(createElement(Provider, { store, children }));
}
function openVilla(): EditorStore {
  const store = createRendererStore();
  store.dispatch(projectFileOpened(referenceVilla('Reference villa')));
  return store;
}
/** What of these is on the plan. */
function shown(store: EditorStore): string[] {
  const html = draw(store, Plan);
  const parts = { names: '>Bedroom 2<', dimensions: '>16.00 m<', grid: 'plan-grid' };
  return Object.entries(parts).flatMap(([part, sign]) =>
    html.includes(sign) ? [part] : [],
  );
}
it('writes names and dimensions and draws the grid, each while it is on', () => {
  const store = openVilla();
  const { workspace, preferences } = store.getState();
  expect(shown(store)).toEqual(['names', 'dimensions', 'grid']);
  store.dispatch(gridChanged(false));
  expect(shown(store)).toEqual(['names', 'dimensions']);
  store.dispatch(preferencesChanged({ ...preferences, showLabels: false }));
  expect(shown(store)).toEqual(['dimensions']);
  store.dispatch(dimensionsChanged(false));
  expect(shown(store)).toEqual([]);
  expect(store.getState().workspace).toBe(workspace);
});
it('remembers on this device what the plan shows', () => {
  const store = openVilla();
  store.dispatch(dimensionsChanged(false));
  store.dispatch(gridChanged(false));
  const { showDimensions, showGrid } = createRendererStore().getState().ui;
  expect([showDimensions, showGrid]).toEqual([false, false]);
});
it('keeps the grid off thumbnails and pictures of the plan', () => {
  expect(draw(openVilla(), () => createElement(PlanSnapshot))).not.toContain('plan-grid');
});
