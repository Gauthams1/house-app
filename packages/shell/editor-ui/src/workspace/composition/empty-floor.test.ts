import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { expect, it, vi } from 'vitest';
import {
  activeLevelChanged,
  buildingCommandIssued,
  createEditorStore,
  pieceSetDown,
  workspacePolicyChanged,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { PlacingOverlay } from '@house/plan-view';

const camera = {
  size: { width: 800, height: 600 },
  frame: { minX: 0, minY: 0, width: 24, depth: 20 },
  zoom: 1,
  pan: { x: 0, y: 0 },
};
function render(store: EditorStore): string {
  const overlay = createElement(PlacingOverlay, {
    ...{ camera, select: vi.fn(), addRoom: vi.fn() },
  });
  return renderToStaticMarkup(createElement(Provider, { store, children: overlay }));
}
function plotStore(): EditorStore {
  const store = createEditorStore();
  const { revision } = store.getState().workspace;
  const command = { type: 'new', upper: 1, basements: 0 } as const;
  store.dispatch(buildingCommandIssued({ revision, command }));
  return store;
}

it('offers the first room of a new house', () => {
  const html = render(plotStore());
  expect(html).toContain('The outline is your plot.');
  expect(html).toContain('Draw the first room');
});

it('leaves a floor with a room alone, and offers a room on the next one', () => {
  const store = plotStore();
  const { revision, building } = store.getState().workspace;
  const size = { x: 6, y: 6, width: 4, depth: 3, material: 'MAT-005' };
  store.dispatch(pieceSetDown({ revision, piece: { kind: 'room', ...size } }));
  expect(render(store)).not.toContain('is empty');
  const above = building?.levels.find((l) => l.elevation > 0);
  store.dispatch(activeLevelChanged(above?.id ?? 'missing'));
  const html = render(store);
  expect(html).toContain(`${above?.name ?? 'missing'} is empty`);
  expect(html).toContain('Add a room to start this floor.');
});

it('offers nothing to someone who can only look', () => {
  const store = plotStore();
  store.dispatch(workspacePolicyChanged({ readOnly: true, limit: 50 }));
  const html = render(store);
  expect(html).toContain('is empty');
  expect(html).not.toContain('<button');
});
