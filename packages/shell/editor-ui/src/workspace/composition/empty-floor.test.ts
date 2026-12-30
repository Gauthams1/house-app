import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { pickUp, putAway } from '@house/editor-react';
import {
  activeLevelChanged,
  buildingCommandIssued,
  createEditorStore,
  pieceSetDown,
  workspacePolicyChanged,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { PlacingOverlay } from '@house/plan-view';
import { SelectionPanel } from '@house/properties-panel';

const camera = {
  size: { width: 800, height: 600 },
  frame: { minX: 0, minY: 0, width: 24, depth: 20 },
  zoom: 1,
  pan: { x: 0, y: 0 },
};
afterEach(putAway);

const overlay = createElement(PlacingOverlay, {
  ...{ camera, select: vi.fn(), addRoom: vi.fn() },
});
function render(store: EditorStore, children: ReactElement = overlay): string {
  return renderToStaticMarkup(createElement(Provider, { store, children }));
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

/** A house with one room on the ground floor and an empty floor above it. */
function houseStore(): EditorStore {
  const store = plotStore();
  const { revision } = store.getState().workspace;
  const size = { x: 6, y: 6, width: 4, depth: 3, material: 'MAT-005' };
  store.dispatch(pieceSetDown({ revision, piece: { kind: 'room', ...size } }));
  return store;
}
function goUp(store: EditorStore): string {
  const { building } = store.getState().workspace;
  const above = building?.levels.find((l) => l.elevation > 0);
  store.dispatch(activeLevelChanged(above?.id ?? 'missing'));
  return above?.name ?? 'missing';
}

it('leaves a floor with a room alone, and offers a room on the next one', () => {
  const store = houseStore();
  expect(render(store)).not.toContain('is empty');
  const name = goUp(store);
  const html = render(store);
  expect(html).toContain(`${name} is empty`);
  expect(html).toMatch(/The outline is your house\..*Add room/);
});

it('says in the Selection panel what to do next, where there is something to do', () => {
  const [issues, way] = [{ of: (): number => 0, onFloor: 0 }, vi.fn()];
  const ways = { addRoom: way, openLibrary: way, openIssues: way, openBuild: way };
  const panel = createElement(SelectionPanel, { issues, ways });
  const store = houseStore();
  expect(render(store, panel)).toContain('Click a room, door or object to change it.');
  goUp(store);
  expect(render(store, panel)).not.toContain('Click a');
  pickUp({ tool: 'room', width: 5, depth: 4 });
  expect(render(store, panel)).toContain('Click the drawing to set it down, or drag');
});

it('offers nothing to someone who can only look', () => {
  const store = plotStore();
  store.dispatch(workspacePolicyChanged({ readOnly: true, limit: 50 }));
  const html = render(store);
  expect(html).toContain('is empty');
  expect(html).not.toContain('<button');
});
